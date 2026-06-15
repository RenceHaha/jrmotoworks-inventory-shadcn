import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSessionUser, getInventoryUserId } from "@/lib/auth";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Get the logged-in user's inventory user ID
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const inventoryUserId = getInventoryUserId(sessionUser);

    const connection = await createConnection();

    const [rows] = await connection.query(`
    SELECT
      p.id AS product_id,
      p.name AS product,
      p.model,
      p.category,
      p.stock_type AS stockType,
      p.unit_of_measure AS unitOfMeasure,
      b.name AS brand,
      p.other_terms,
      pv.qty_per_box AS qtyPerBox,
      pv.id AS variant_id,
      s.name AS supplier,
      pv.unit_price AS unit,
      pv.selling_price AS selling,
      cs.stock,
      sl_data.sold,
      (pv.selling_price * cs.stock) AS value,
      sl_data.sales,
      CASE WHEN pv.qty_per_box IS NOT NULL THEN stl_data.purchases / pv.qty_per_box ELSE stl_data.purchases END as purchases,
      -- income = revenue - cost of goods sold
      (CASE WHEN pv.qty_per_box IS NOT NULL THEN sl_data.sales - sl_data.cogs / pv.qty_per_box ELSE sl_data.sales - sl_data.cogs END) as income
    FROM products p
    LEFT JOIN product_variants pv ON p.id = pv.product_id AND pv.is_active = 1
    LEFT JOIN brands b ON pv.brand_id = b.id
    LEFT JOIN suppliers s ON pv.supplier_id = s.id
    LEFT JOIN current_stock cs ON pv.id = cs.variant_id

    -- Aggregated sales data
    LEFT JOIN (
      SELECT
        variant_id,
        SUM(sold_qty) AS sold,
        SUM(sold_qty * sl.selling_price) AS sales,
        SUM(sold_qty * pv.unit_price) AS cogs -- Cost of goods sold
      FROM sales_log sl
      JOIN product_variants pv ON sl.variant_id = pv.id
      GROUP BY variant_id
    ) sl_data ON pv.id = sl_data.variant_id

    -- Aggregated purchase data
    LEFT JOIN (
      SELECT
        variant_id,
        SUM(quantity * pv.unit_price) AS purchases
      FROM stock_log sl
      JOIN product_variants pv ON pv.id = sl.variant_id
      GROUP BY variant_id
    ) stl_data ON pv.id = stl_data.variant_id

    WHERE p.is_active = 1 AND p.user_id = ?
    `, [inventoryUserId]);

    const productsMap = new Map();

    rows.forEach(row => {
      if (!productsMap.has(row.product_id)) {
        productsMap.set(row.product_id, {
          id: row.product_id,
          product: row.product,
          model: row.model,
          category: row.category,
          stockType: row.stockType || 'counted',
          unitOfMeasure: row.unitOfMeasure || 'pcs',
          subRows: [],
        });
      }

      const product = productsMap.get(row.product_id);
      if (row.variant_id) {
        product.subRows.push({
          id: row.variant_id,
          product: product.product,
          supplier: row.supplier,
          brand: row.brand,
          qtyPerBox: row.qtyPerBox,
          unit: row.unit || 0,
          selling: row.selling || 0,
          stock: row.stock || 0,
          sold: row.sold || 0,
          value: row.value || 0,
          sales: row.sales || 0,
          purchases: row.purchases || 0,
          income: row.income || 0,
          stockType: product.stockType,
          unitOfMeasure: product.unitOfMeasure,
        });
      }
    });

    const products = Array.from(productsMap.values());
    await connection.release();
    return NextResponse.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}