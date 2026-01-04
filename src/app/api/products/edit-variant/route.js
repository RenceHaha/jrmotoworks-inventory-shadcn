import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSessionUser, getInventoryUserId } from "@/lib/auth";

function formatCurrency(value) {
  return `₱${parseFloat(value).toFixed(2)}`;
}

function joinChanges(changes) {
  if (changes.length === 1) return changes[0];
  return `${changes.slice(0, -1).join(', ')} and ${changes[changes.length - 1]}`;
}

export async function POST(req) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const inventoryUserId = getInventoryUserId(sessionUser);

  let connection;
  try {
    connection = await createConnection();
    const body = await req.json();
    const { id, supplier, sellingPrice, unitPrice, brand, quantityPerBox } = body;

    // 1. Fetch old data for comparison
    const [oldRows] = await connection.query(
      `SELECT pv.unit_price, pv.selling_price, pv.qty_per_box, s.name AS supplier, b.name AS brand, p.name AS product_name
       FROM product_variants pv
       LEFT JOIN suppliers s ON pv.supplier_id = s.id
       LEFT JOIN brands b ON pv.brand_id = b.id
       LEFT JOIN products p ON pv.product_id = p.id
       WHERE pv.id = ?`,
      [id]
    );

    if (oldRows.length === 0) {
      return NextResponse.json({ error: "Variant not found" }, { status: 404 });
    }

    const oldData = oldRows[0];

    // 2. Get supplier ID
    let supplierId = null;
    if (supplier) {
      const [rows] = await connection.query('SELECT id FROM suppliers WHERE name = ? AND user_id = ?', [supplier, inventoryUserId]);
      if (rows.length > 0) {
        supplierId = rows[0].id;
      } else {
        // Create new supplier
        const [insertResult] = await connection.query(
          "INSERT INTO suppliers(name, location, user_id) VALUES (?, 'Not Set', ?)",
          [supplier, inventoryUserId]
        );
        supplierId = insertResult.insertId;
      }
    }

    // 3. Get brand ID
    let brandId = null;
    if (brand) {
      const [rows] = await connection.query('SELECT id FROM brands WHERE name = ? AND user_id = ?', [brand, inventoryUserId]);
      if (rows.length > 0) {
        brandId = rows[0].id;
      } else {
        // Create new brand
        const [insertResult] = await connection.query(
          "INSERT INTO brands(name, user_id) VALUES (?, ?)",
          [brand, inventoryUserId]
        );
        brandId = insertResult.insertId;
      }
    }

    // 4. Update variant with all fields including brand and qty_per_box
    const [result] = await connection.query(
      `UPDATE product_variants
       SET supplier_id = ?, selling_price = ?, unit_price = ?, brand_id = ?, qty_per_box = ?
       WHERE id = ?`,
      [supplierId, sellingPrice, unitPrice, brandId, quantityPerBox || null, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Variant not found or no changes made" }, { status: 404 });
    }

    // 4. Detect changes for history log
    let changes = [];

    if (parseFloat(oldData.unit_price) !== parseFloat(unitPrice)) {
      changes.push(`unit price from ${formatCurrency(oldData.unit_price)} to ${formatCurrency(unitPrice)}`);
    }
    if (parseFloat(oldData.selling_price) !== parseFloat(sellingPrice)) {
      changes.push(`selling price from ${formatCurrency(oldData.selling_price)} to ${formatCurrency(sellingPrice)}`);
    }
    if (oldData.supplier !== supplier) {
      changes.push(`supplier from "${oldData.supplier || 'N/A'}" to "${supplier || 'N/A'}"`);
    }

    if (changes.length > 0) {
      const activityRecord = {
        action: 'edit_variant',
        variant_id: id,
        product_name: oldData.product_name,
        old_values: {
          unit_price: parseFloat(oldData.unit_price),
          selling_price: parseFloat(oldData.selling_price),
          supplier: oldData.supplier
        },
        new_values: {
          unit_price: parseFloat(unitPrice),
          selling_price: parseFloat(sellingPrice),
          supplier: supplier
        },
        changes_summary: joinChanges(changes),
        actor_id: sessionUser.userId,
        actor_name: sessionUser.username
      };

      await connection.query(
        'INSERT INTO activity_history (record, user_id) VALUES (?, ?)',
        [JSON.stringify(activityRecord), inventoryUserId]
      );
    }
    connection.release();
    return NextResponse.json({ message: "Variant updated successfully" });
  } catch (error) {
    console.error("Error updating variant:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
