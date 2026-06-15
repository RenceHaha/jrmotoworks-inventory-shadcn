import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSessionUser, getInventoryUserId } from "@/lib/auth";

function cleanName(name) {
  if (!name) return "";
  return name.toLowerCase().replace(/\s+/g, '');
}

export async function POST(req) {
  // Get the logged-in user's inventory user ID
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const inventoryUserId = getInventoryUserId(sessionUser);

  const body = await req.json();
  const {
    productName,
    model,
    category,
    brand,
    supplier,
    qtyPerBox,
    unitPrice,
    sellingPrice,
    description,
    boxQty,
    partialQty,
    otherTerm,
    stockType,
    unitOfMeasure
  } = body;

  if (!productName) {
    return NextResponse.json({ error: "Product name is required" }, { status: 400 });
  }

  if (!unitPrice) {
    return NextResponse.json({ error: "Unit Price is required" }, { status: 400 });
  }

  if (!sellingPrice) {
    return NextResponse.json({ error: "Selling Price is required" }, { status: 400 });
  }

  if (!category) {
    return NextResponse.json({ error: "Category is required " }, { status: 400 });
  }

  let connection;
  try {
    connection = await createConnection();
    await connection.beginTransaction();

    // 1. Handle Brand (filter by user_id)
    let brandId = null;
    if (brand) {
      const [brandRows] = await connection.query(
        'SELECT id, name FROM brands WHERE name LIKE ? AND user_id = ?',
        [`%${brand}%`, inventoryUserId]
      );
      const cleanedBrand = cleanName(brand);
      const existingBrand = brandRows.find(b => cleanName(b.name) === cleanedBrand);

      if (existingBrand) {
        brandId = existingBrand.id;
      } else {
        const [insertBrandResult] = await connection.query(
          'INSERT INTO brands (name, user_id) VALUES (?, ?)',
          [brand, inventoryUserId]
        );
        brandId = insertBrandResult.insertId;
      }
    }

    // 2. Insert into products table with user_id
    // stockType: 'counted' (default), 'uncounted' (needs count), 'measured' (by unit)
    const productData = {
      name: productName,
      category,
      stock_type: stockType || 'counted',
      unit_of_measure: unitOfMeasure || 'pcs',
      model: model || null,
      description: description || null,
      other_terms: otherTerm || null,
      user_id: inventoryUserId
    };

    const [insertProductResult] = await connection.query('INSERT INTO products SET ?', productData);
    const productId = insertProductResult.insertId;

    // 3. Handle Supplier (filter by user_id)
    let supplierId = null;
    if (supplier) {
      const [supplierRows] = await connection.query(
        'SELECT id FROM suppliers WHERE name = ? AND user_id = ?',
        [supplier, inventoryUserId]
      );
      if (supplierRows.length > 0) {
        supplierId = supplierRows[0].id;
      } else {
        const [insertSupplierResult] = await connection.query(
          'INSERT INTO suppliers (name, user_id) VALUES (?, ?)',
          [supplier, inventoryUserId]
        );
        supplierId = insertSupplierResult.insertId;
      }
    }

    const variantData = {
      product_id: productId,
      supplier_id: supplierId,
      brand_id: brandId,
      selling_price: sellingPrice,
      unit_price: unitPrice,
      qty_per_box: qtyPerBox || null
    };
    const [insertVariantResult] = await connection.query('INSERT INTO product_variants SET ?', variantData);
    const variantId = insertVariantResult.insertId;

    // 5. Calculate and insert into stock_log with user_id
    let totalStock = 0;
    if (qtyPerBox && boxQty) {
      totalStock += Number(boxQty) * Number(qtyPerBox);
    }
    if (partialQty) {
      totalStock += Number(partialQty);
    }

    let stockLogId = null;
    if (totalStock > 0) {
      const [insertStockLogResult] = await connection.query(
        'INSERT INTO stock_log (variant_id, quantity, user_id) VALUES (?, ?, ?)',
        [variantId, totalStock, inventoryUserId]
      );
      stockLogId = insertStockLogResult.insertId;
    }

    const activityRecord = {
      action: 'add_product',
      product_id: productId,
      product_name: productName,
      actor_id: sessionUser.userId,
      actor_name: sessionUser.username,
    };

    if (qtyPerBox) activityRecord.qty_per_box = qtyPerBox;
    if (category) activityRecord.category = category;
    if (model) activityRecord.model = model;
    if (brand) activityRecord.brand = brand;
    if (description) activityRecord.description = description;
    if (otherTerm) activityRecord.other_terms = otherTerm;
    if (stockType) activityRecord.stock_type = stockType;
    if (unitOfMeasure) activityRecord.unit_of_measure = unitOfMeasure;

    activityRecord.variant_details = {
      variant_id: variantId,
      supplier_id: supplierId,
      supplier_name: supplier,
      selling_price: sellingPrice,
      unit_price: unitPrice,
      stock_log_id: stockLogId
    };

    // Insert activity with user_id
    await connection.query(
      'INSERT INTO activity_history (record, user_id) VALUES (?, ?)',
      [JSON.stringify(activityRecord), inventoryUserId]
    );

    await connection.commit();
    connection.release();
    return NextResponse.json({ message: "Product added successfully", productId: productId });

  } catch (error) {
    if (connection) {
      await connection.rollback();
      connection.release();
    }
    console.error("Error inserting product:", error);
    return NextResponse.json({ error: "Failed to add product", message: error.message }, { status: 500 });
  }
}
