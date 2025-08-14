import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req) {
  const body = await req.json();
  let variantId = body.variantId
  const {
    supplier,
    quantityPerBox,
    unitPrice,
    sellingPrice,
    boxQuantity,
    partialQuantity,
    isNewUnitPrice,
    isNewSupplier,
    isNewSellingPrice
    }  = body;
  
  let connection;
  try {
    connection = await createConnection();
    await connection.beginTransaction();

    const [supplierResult] = await connection.query(
      "SELECT id FROM suppliers WHERE name = ?",
      [supplier]
    );

    if (supplierResult.length === 0) {
      await connection.rollback();
      return NextResponse.json({ error: "Supplier not found" }, { status: 404 });
    }
    const supplierId = supplierResult[0].id;

    const [query] = await connection.query(
      `SELECT pv.id as variant_id, p.name as productName, p.id as product_id, s.id as supplier_id, s.name as supplier_name, pv.unit_price, pv.selling_price
      FROM product_variants pv
      LEFT JOIN products p ON p.id = pv.product_id
      LEFT JOIN suppliers s ON s.id = pv.supplier_id
      WHERE pv.id = ?`, [variantId]
    )

    if (query.length === 0) {
      await connection.rollback();
      return NextResponse.json({ error: "Product variant not found" }, { status: 404 });
    }

    let productObj = query[0]
    
    if(isNewSupplier || isNewSellingPrice || isNewUnitPrice){
      const [insertVariant] = await connection.query(
        "INSERT INTO product_variants(product_id, supplier_id, selling_price, unit_price) VALUES (?, ?, ?, ?)",
        [productObj.product_id, supplierId, sellingPrice, unitPrice]
      )
      variantId = insertVariant.insertId
    }

    let stocks = 0;
    stocks += (boxQuantity * quantityPerBox) + partialQuantity

    await connection.query(
      "INSERT INTO stock_log(variant_id, quantity) VALUES (?, ?)",
      [variantId, stocks]
    );

    await connection.query(
      'INSERT INTO action_history(description, type) VALUES (?, ?)',
      [`${stocks} unit${stocks > 1 ? 's' : ''} of stock were added to ${productObj.productName}.`, 'add_stock']
    )

    await connection.commit();
    return NextResponse.json({ message: `Stocks added successfully ${isNewUnitPrice ? 'New unit price' : ''} ${isNewSellingPrice ? 'New selling price' : ''} ${isNewSupplier ? 'New supplier price' : ''}` });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error("Error inserting product:", error);
    return NextResponse.json({ error: "Failed to add stocks", message: error.message }, { status: 500 });
  }
}
