import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

function cleanName(name) {
  if (!name) return "";
  return name.toLowerCase().replace(/\s+/g, '');
}

export async function POST(req) {
  const body = await req.json();
  const {
    productId,
    productName,
    model,
    category,
    brand,
    qtyPerBox,
    description,
    otherTerm
  } = body;

  if (!productId) {
    return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
  }

  if (!productName || !brand || !category) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  let connection;
  try {
    connection = await createConnection();
    await connection.beginTransaction();

    // Fetch old data for comparison
    const [oldRows] = await connection.query(
      `SELECT p.name, p.model, p.category, p.description, p.other_terms, p.qty_per_box, b.name AS brand
       FROM products p
       LEFT JOIN brands b ON p.brand_id = b.id
       WHERE p.id = ?`,
      [productId]
    );
    const oldData = oldRows[0];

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

    // 2. Update products table
    const productData = {
      name: productName,
      category,
      model: model || null,
      description: description || null,
      other_terms: otherTerm || null,
      qty_per_box: qtyPerBox || null,
      brand_id: brandId
    };

    await connection.query('UPDATE products SET ? WHERE id = ?', [productData, productId]);

    // 3. Build history changes
    let changes = [];

    if (oldData.name !== productName) {
      changes.push(`product name from "${oldData.name}" to "${productName}"`);
    }
    if (oldData.model !== model) {
      changes.push(`model from "${oldData.model || 'N/A'}" to "${model || 'N/A'}"`);
    }
    if (oldData.category !== category) {
      changes.push(`category from "${oldData.category}" to "${category}"`);
    }
    if (oldData.brand !== brand) {
      changes.push(`brand from "${oldData.brand}" to "${brand}"`);
    }
    if (oldData.qty_per_box !== qtyPerBox) {
      changes.push(`qty per box from "${oldData.qty_per_box || 'N/A'}" to "${qtyPerBox || 'N/A'}"`);
    }
    if (oldData.description !== description) {
      changes.push(`description from "${oldData.description || 'N/A'}" to "${description || 'N/A'}"`);
    }
    if (oldData.other_terms !== otherTerm) {
      changes.push(`other terms from "${oldData.other_terms || 'N/A'}" to "${otherTerm || 'N/A'}"`);
    }

    // Helper to join with "and"
    const joinChanges = (arr) => {
      if (arr.length === 1) return arr[0];
      return `${arr.slice(0, -1).join(', ')} and ${arr[arr.length - 1]}`;
    };

    // 4. Insert into activity_history if there are changes
    if (changes.length > 0) {
      const activityRecord = {
        action: 'edit_product',
        product_id: productId,
        product_name: productName,
        old_values: {
          name: oldData.name,
          model: oldData.model,
          category: oldData.category,
          brand: oldData.brand,
          qty_per_box: oldData.qty_per_box,
          description: oldData.description
        },
        new_values: {
          name: productName,
          model: model,
          category: category,
          brand: brand,
          qty_per_box: qtyPerBox,
          description: description
        },
        changes_summary: joinChanges(changes)
      };

      await connection.query(
        'INSERT INTO activity_history (record) VALUES (?)',
        [JSON.stringify(activityRecord)]
      );
    }

    await connection.commit();
    connection.release();
    return NextResponse.json({ message: "Product updated successfully", productId: productId });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error("Error updating product:", error);
    return NextResponse.json({ error: "Failed to update product", details: error.message }, { status: 500 });
  }
}
