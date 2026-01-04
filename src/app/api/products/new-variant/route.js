import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSessionUser, getInventoryUserId } from "@/lib/auth";

export async function POST(req) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const inventoryUserId = getInventoryUserId(sessionUser);

  const body = await req.json();
  const {
    id,
    supplier,
    unitPrice,
    sellingPrice,
    brand,
    quantityPerBox
  } = body;

  let connection;
  try {
    connection = await createConnection();
    await connection.beginTransaction();

    if (!id) {
      return NextResponse.json({ error: "id is required" }, { status: 500 });
    }

    const [product] = await connection.query(
      'SELECT name as productName FROM products WHERE id = ?',
      [id]
    )

    // Get supplier ID
    let supplierId = null;
    if (supplier) {
      const [supplierResult] = await connection.query('SELECT * FROM suppliers WHERE name = ? AND user_id = ?', [supplier, inventoryUserId])
      if (supplierResult.length > 0) {
        supplierId = supplierResult[0].id
      } else {
        const [insertSupplier] = await connection.query(
          "INSERT INTO suppliers(name, location, user_id) VALUES (?, 'Not Set', ?)",
          [supplier, inventoryUserId]
        )
        supplierId = insertSupplier.insertId
      }
    }

    // Get brand ID
    let brandId = null;
    if (brand) {
      const [brandResult] = await connection.query('SELECT * FROM brands WHERE name = ? AND user_id = ?', [brand, inventoryUserId])
      if (brandResult.length > 0) {
        brandId = brandResult[0].id
      } else {
        const [insertBrand] = await connection.query(
          "INSERT INTO brands(name, user_id) VALUES (?, ?)",
          [brand, inventoryUserId]
        )
        brandId = insertBrand.insertId
      }
    }

    // Insert variant with brand_id and qty_per_box
    const [variant] = await connection.query(
      'INSERT INTO product_variants(product_id, selling_price, unit_price, supplier_id, brand_id, qty_per_box) VALUES (?, ?, ?, ?, ?, ?)',
      [id, sellingPrice, unitPrice, supplierId, brandId, quantityPerBox || null]
    );


    const activityRecord = {
      action: 'add_variant',
      product_id: id,
      product_name: product[0].productName,
      variant_id: variant.insertId,
      supplier: supplier || null,
      unit_price: unitPrice,
      selling_price: sellingPrice,
      actor_id: sessionUser.userId,
      actor_name: sessionUser.username
    };

    await connection.query(
      'INSERT INTO activity_history (record, user_id) VALUES (?, ?)',
      [JSON.stringify(activityRecord), inventoryUserId]
    );

    await connection.commit();
    connection.release();
    return NextResponse.json({ message: "Added new variant" }, { status: 201 });
  } catch (error) {
    console.error("Error adding new variant:", error);
    if (connection) {
      await connection.rollback();
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}