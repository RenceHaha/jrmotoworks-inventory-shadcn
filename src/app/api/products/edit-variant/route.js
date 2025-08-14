import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

function formatCurrency(value) {
  return `₱${parseFloat(value).toFixed(2)}`;
}

function joinChanges(changes) {
  if (changes.length === 1) return changes[0];
  return `${changes.slice(0, -1).join(', ')} and ${changes[changes.length - 1]}`;
}

export async function POST(req) {
  let connection;
  try {
    connection = await createConnection();
    const body = await req.json();
    const { id, supplier, selling_price, unit_price } = body;

    // 1. Fetch old data for comparison
    const [oldRows] = await connection.query(
      `SELECT pv.unit_price, pv.selling_price, s.name AS supplier, p.name AS product_name
       FROM product_variants pv
       LEFT JOIN suppliers s ON pv.supplier_id = s.id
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
      const [rows] = await connection.query('SELECT id FROM suppliers WHERE name = ?', [supplier]);
      if (rows.length > 0) {
        supplierId = rows[0].id;
      } else {
        return NextResponse.json({ error: "Supplier not found" }, { status: 404 });
      }
    }

    // 3. Update variant
    const [result] = await connection.query(
      `UPDATE product_variants
       SET supplier_id = ?, selling_price = ?, unit_price = ?
       WHERE id = ?`,
      [supplierId, selling_price, unit_price, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Variant not found or no changes made" }, { status: 404 });
    }

    // 4. Detect changes for history log
    let changes = [];

    if (parseFloat(oldData.unit_price) !== parseFloat(unit_price)) {
      changes.push(`unit price from ${formatCurrency(oldData.unit_price)} to ${formatCurrency(unit_price)}`);
    }
    if (parseFloat(oldData.selling_price) !== parseFloat(selling_price)) {
      changes.push(`selling price from ${formatCurrency(oldData.selling_price)} to ${formatCurrency(selling_price)}`);
    }
    if (oldData.supplier !== supplier) {
      changes.push(`supplier from "${oldData.supplier || 'N/A'}" to "${supplier || 'N/A'}"`);
    }

    if (changes.length > 0) {
      await connection.query(
        'INSERT INTO action_history(description, type) VALUES (?, ?)',
        [
          `Updated an entry from ${oldData.product_name} changing ${joinChanges(changes)}.`,
          'edit_variant'
        ]
      );
    }

    return NextResponse.json({ message: "Variant updated successfully" });
  } catch (error) {
    console.error("Error updating variant:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}
