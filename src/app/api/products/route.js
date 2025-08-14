import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const connection = await createConnection();
    // const [rows] = await connection.query(`
    //     SELECT 
    //     p.product_id as id,
    //     p.name as product,
    //     IFNULL(p.qtyPerBox, 0) as qtyPerBox,
    //     IFNULL(p.model, 'N/A') as model,
    //     p.category,
    //     IFNULL(b.name, 'N/A') as brand,
    //     IFNULL(s.name, 'N/A') as supplier,
    //     COALESCE(stl.selling, p.selling) AS selling,
    //     COALESCE(stl.unit, p.unit) AS unit,
    //     SUM(IFNULL(stl.stock, 0) - IFNULL(sale.sold, 0) - IFNULL(sr.removed, 0)) AS stock,
    //     SUM(IFNULL(sale.sold, 0)) AS qty_sold,
    //     SUM((IFNULL(stl.selling, 0) * (IFNULL(stl.stock, 0)) - (IFNULL(stl.selling, 0) * (IFNULL(sale.sold, 0) )))) AS value
    //     FROM products p
    //     LEFT JOIN brands b ON b.brand_id = p.brand_id
    //     LEFT JOIN stocks_log stl ON stl.product_id = p.product_id
    //     LEFT JOIN suppliers s ON s.supplier_id = stl.supplier_id
    //     LEFT JOIN sales_log sale ON sale.stock_id = stl.stock_id
    //     LEFT JOIN stocks_removal sr ON stl.stock_id = sr.stock_id
    //     GROUP BY p.product_id, selling, unit, p.name
    //     `);
    const [rows] = await connection.query(`
    SELECT
      p.id AS product_id,
      p.name AS product,
      p.model,
      p.category,
      b.name AS brand,
      p.qty_per_box AS qtyPerBox,
      pv.id AS variant_id,
      s.name AS supplier,
      pv.unit_price AS unit,
      pv.selling_price AS selling,
      cs.stock,
      (pv.selling_price * cs.stock) AS value
    FROM products p
    LEFT JOIN product_variants pv ON p.id = pv.product_id
    LEFT JOIN brands b ON p.brand_id = b.id
    LEFT JOIN suppliers s ON pv.supplier_id = s.id
    LEFT JOIN current_stock cs ON pv.id = cs.variant_id
    WHERE pv.is_active <> 0 and p.is_active <> 0
    `);

    const productsMap = new Map();
    
    rows.forEach(row => {
      if (!productsMap.has(row.product_id)) {
        productsMap.set(row.product_id, {
          id: row.product_id,
          product: row.product,
          model: row.model,
          category: row.category,
          brand: row.brand,
          qtyPerBox: row.qtyPerBox,
          subRows: [],
        });
      }
      
      const product = productsMap.get(row.product_id);
      if (row.variant_id) {
        let stock = row.stock || 0;
        let selling = row.selling || 0;
        let unit = row.unit || 0;
        let value = row.value || 0;

        product.subRows.push({
          id: row.variant_id,
          product: product.product,
          supplier: row.supplier,
          unit: unit,
          selling: selling,
          stock: stock,
          value: value,
        });
      }
    });

    const products = Array.from(productsMap.values());
    return NextResponse.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}