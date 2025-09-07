import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

function cleanName(name) {
  if (!name) return "";
  return name.toLowerCase().replace(/\s+/g, '');
}

export async function POST(req) {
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
    otherTerm
  } = body;

  if (!productName) {
    return NextResponse.json({ error: "Product name is required" }, { status: 400 });
  }
  
  if (!unitPrice){
    return NextResponse.json({ error: "Unit Price is required" }, { status: 400 });
  }

  if (!sellingPrice){
    return NextResponse.json({ error: "Selling Price is required" }, { status: 400 });
  }

  if (!category){
    return NextResponse.json({ error: "Category is required " }, { status: 400 }); 
  }

  try {
    const connection = await createConnection();
    await connection.beginTransaction();

    // 1. Handle Brand
    let brandId = null;
    if (brand) {
      const [brandRows] = await connection.query('SELECT id, name FROM brands WHERE name LIKE ?', [`%${brand}%`]);
      const cleanedBrand = cleanName(brand);
      const existingBrand = brandRows.find(b => cleanName(b.name) === cleanedBrand);

      if (existingBrand) {
        brandId = existingBrand.id;
      } else {
        const [insertBrandResult] = await connection.query('INSERT INTO brands (name) VALUES (?)', [brand]);
        brandId = insertBrandResult.insertId;
      }
    }

    // 2. Insert into products table
    const productData = {
      name: productName,
      category,
      model: model || null,
      description: description || null,
      other_terms: otherTerm || null,
      qty_per_box: qtyPerBox || null,
      brand_id: brandId
    };

    const [insertProductResult] = await connection.query('INSERT INTO products SET ?', productData);
    const productId = insertProductResult.insertId;

    // 3. Handle Supplier
    let supplierId = null;
    if (supplier) {
        const [supplierRows] = await connection.query('SELECT id FROM suppliers WHERE name = ?', [supplier]);
        if (supplierRows.length > 0) {
            supplierId = supplierRows[0].id;
        } else {
            const [insertSupplierResult] = await connection.query('INSERT INTO suppliers (name) VALUES (?)', [supplier]);
            supplierId = insertSupplierResult.insertId;
        }
    }

    // 4. Insert into product_variants
    const variantData = {
      product_id: productId,
      supplier_id: supplierId,
      selling_price: sellingPrice,
      unit_price: unitPrice
    };
    const [insertVariantResult] = await connection.query('INSERT INTO product_variants SET ?', variantData);
    const variantId = insertVariantResult.insertId;

    // 5. Calculate and insert into stock_log
    let totalStock = 0;
    if (qtyPerBox && boxQty) {
      totalStock += Number(boxQty) * Number(qtyPerBox);
    }
    if (partialQty) {
      totalStock += Number(partialQty);
    }

    let stockLogId = null;
    if (totalStock > 0) {
      const [insertStockLogResult] = await connection.query('INSERT INTO stock_log (variant_id, quantity) VALUES (?, ?)', [variantId, totalStock]);
      stockLogId = insertStockLogResult.insertId;
    }

    const activityRecord = {
      action: 'add_product',
      product_id: productId,
      product_name: productName,
    };

    if (qtyPerBox) activityRecord.qty_per_box = qtyPerBox;
    if (category) activityRecord.category = category;
    if (model) activityRecord.model = model;
    if (brand) activityRecord.brand = brand;
    if (description) activityRecord.description = description;
    if (otherTerm) activityRecord.other_terms = otherTerm;

    activityRecord.variant_details = {
      variant_id: variantId,
      supplier_id: supplierId,
      supplier_name: supplier,
      selling_price: sellingPrice,
      unit_price: unitPrice,
      stock_log_id: stockLogId
    };

    await connection.query(
      'INSERT INTO activity_history (record) VALUES (?)',
      [JSON.stringify(activityRecord)]
    );

    await connection.commit();
    connection.release();
    return NextResponse.json({ message: "Product added successfully", productId: productId });

  } catch (error) {
    await connection.rollback();
    console.error("Error inserting product:", error);
    return NextResponse.json({ error: "Failed to add product", message: error }, { status: 500 });
  }
}
