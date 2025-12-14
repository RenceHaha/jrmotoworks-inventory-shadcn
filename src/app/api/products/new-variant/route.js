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
    sellingPrice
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

    const [variant] = await connection.query(
      'INSERT INTO product_variants(product_id, selling_price, unit_price) VALUES (?, ?, ?)',
      [id, sellingPrice, unitPrice]
    );

    let supplierId
    if (supplier) {
      const [supplierResult] = await connection.query('SELECT * FROM suppliers WHERE name = ? AND user_id = ?', [supplier, inventoryUserId])
      if (supplierResult.length > 0) {
        supplierId = supplierResult[0].id
        await connection.query("UPDATE product_variants SET supplier_id = ? WHERE id = ?", [supplierId, variant.insertId])
      } else {
        const [insertSupplier] = await connection.query(
          "INSERT INTO suppliers(name, location, user_id) VALUES (?, 'Not Set', ?)",
          [supplier, inventoryUserId]
        )
        supplierId = insertSupplier.insertId
        await connection.query("UPDATE product_variants SET supplier_id = ? WHERE id = ?", [supplierId, variant.insertId])
      }
    }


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