import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSessionUser, getInventoryUserId } from "@/lib/auth";

export async function POST(req) {
  // Get the logged-in user's inventory user ID
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const inventoryUserId = getInventoryUserId(sessionUser);

  const body = await req.json();
  let variantId = body.id
  const {
    supplier,
    quantityPerBox,
    unitPrice,
    sellingPrice,
    boxQuantity,
    partialQuantity,
  } = body;

  let connection;
  try {
    connection = await createConnection();
    await connection.beginTransaction();

    if (!variantId) {
      return NextResponse.json({ error: "Variant ID is not defined" }, { status: 404 });
    }

    // Verify variant belongs to user
    const [query] = await connection.query(
      `SELECT pv.id as variant_id, p.id as product_id, p.name as productName, p.id as product_id, s.id as supplier_id, IFNULL(s.name, 'Undefined') as supplier_name, pv.unit_price, pv.selling_price
        FROM product_variants pv
        LEFT JOIN products p ON p.id = pv.product_id
        LEFT JOIN suppliers s ON s.id = pv.supplier_id
        WHERE pv.id = ? AND p.user_id = ?`, [variantId, inventoryUserId]
    )

    if (query.length === 0) {
      await connection.rollback();
      return NextResponse.json({ error: `Product variant(${variantId}) not found` }, { status: 404 });
    }

    let productObj = query[0]

    if (
      (productObj.supplier_name !== supplier) ||
      Number(productObj.selling_price) !== Number(sellingPrice) ||
      Number(productObj.unit_price) !== Number(unitPrice)
    ) {
      const [insertVariant] = await connection.query(
        "INSERT INTO product_variants(product_id, selling_price, unit_price) VALUES (?, ?, ?)",
        [productObj.product_id, sellingPrice, unitPrice]
      )
      variantId = insertVariant.insertId

      // Check supplier with user_id filter
      const [fetchSupplier] = await connection.query(
        "SELECT * FROM suppliers WHERE name = ? AND user_id = ?",
        [supplier, inventoryUserId]
      )

      if (fetchSupplier.length > 0) {
        await connection.query(
          "UPDATE product_variants SET supplier_id = ? WHERE id = ?",
          [fetchSupplier[0].id, variantId]
        )
      } else if (supplier !== productObj.supplier_name && supplier !== "") {
        const [insertSupplier] = await connection.query(
          "INSERT INTO suppliers(name, location, user_id) VALUES(?,?,?)",
          [supplier, "Not Set", inventoryUserId]
        )

        await connection.query(
          "UPDATE product_variants SET supplier_id = ? WHERE id = ?",
          [insertSupplier.insertId, variantId]
        )
      }

    }

    let stocks = 0;

    // Add box quantity * quantity per box
    if (Number(quantityPerBox) > 0 && Number(boxQuantity) > 0) {
      stocks += (Number(boxQuantity) || 0) * (Number(quantityPerBox) || 0);
    }

    // Add partial quantity
    if (Number(partialQuantity) > 0) {
      stocks += Number(partialQuantity);
    }

    // Insert stock_log with user_id
    await connection.query(
      "INSERT INTO stock_log(variant_id, quantity, user_id) VALUES (?, ?, ?)",
      [variantId, stocks, inventoryUserId]
    );

    const activityRecord = {
      action: 'add_stock',
      product_id: productObj.product_id,
      product_name: productObj.productName,
      variant_id: variantId,
      quantity_added: stocks,
      supplier: supplier || productObj.supplier_name,
      unit_price: unitPrice,
      selling_price: sellingPrice,
      actor_id: sessionUser.userId,
      actor_name: sessionUser.username
    };

    // Insert activity with user_id
    await connection.query(
      'INSERT INTO activity_history (record, user_id) VALUES (?, ?)',
      [JSON.stringify(activityRecord), inventoryUserId]
    );

    await connection.commit();
    return NextResponse.json({ message: `${stocks} Stocks added successfully` });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error("Error inserting product:", error);
    return NextResponse.json({ error: `Failed to add stocks ${error.message}`, message: error.message }, { status: 500 });
  } finally {
    connection.release()
  }
}
