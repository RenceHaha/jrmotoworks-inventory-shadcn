import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const connection = await createConnection();
    const body = req.json()
    const { dateStart, dateEnd } = body
    const [rows] = await connection.query(`
    SELECT
      p.id AS product_id,
      p.name AS product,
      p.model,
      p.category,
      b.name AS brand,
      p.other_terms,
      pv.qty_per_box AS qtyPerBox,
      pv.id AS variant_id,
      s.name AS supplier,
      pv.unit_price AS unit,
      CASE WHEN pv.qty_per_box IS NOT NULL THEN (pv.unit_price / pv.qty_per_box) ELSE pv.unit_price END AS per_piece,
      CASE WHEN pv.qty_per_box IS NOT NULL THEN ((pv.unit_price / pv.qty_per_box) * stl_data.purchase_qty) ELSE pv.unit_price * stl_data.purchase_qty END AS total_cost,
      stl_data.purchase_qty,
      DATE_FORMAT(stl_data.date, '%Y %M %d %h:%i %p') as date
    FROM products p
    LEFT JOIN product_variants pv ON p.id = pv.product_id
    LEFT JOIN brands b ON pv.brand_id = b.id
    LEFT JOIN suppliers s ON pv.supplier_id = s.id
    LEFT JOIN current_stock cs ON pv.id = cs.variant_id

    -- Aggregated purchase data
    LEFT JOIN (
      SELECT
        variant_id,
        SUM(quantity) AS purchase_qty,
        sl.created_at AS date
      FROM stock_log sl
      JOIN product_variants pv ON pv.id = sl.variant_id
      GROUP BY variant_id, DATE(sl.created_at)
    ) stl_data ON pv.id = stl_data.variant_id
    
    ${dateEnd ? 'WHERE DATE(stl_data.date) BETWEEN DATE(?) AND DATE(?)' //if dateEnd is defined then return a date ranged data
        : dateStart ? 'WHERE DATE(stl_data.date) = DATE(?)'  //if dateStart is defined then return the purchases during that date
          : 'WHERE DATE(stl_data.date) = DATE(CURRENT_DATE)'} `); //by default return the recent purchases

    const productsMap = new Map();

    rows.forEach(row => {
      if (!productsMap.has(row.product_id)) {
        productsMap.set(row.product_id, {
          id: row.product_id,
          product: row.product,
          model: row.model,
          category: row.category,
          subRows: [],
        });
      }

      const product = productsMap.get(row.product_id);
      if (row.variant_id) {
        let unit = row.unit || 0;
        let purchase_qty = row.purchase_qty || 0;
        let date = row.date || "No Date";
        let total_cost = row.total_cost || 0;

        product.subRows.push({
          id: row.variant_id,
          product: product.product,
          supplier: row.supplier,
          unit: unit,
          brand: row.brand,
          qtyPerBox: row.qtyPerBox,
          per_piece: row.per_piece,
          purchase_qty: purchase_qty,
          date: date,
          total_cost: total_cost
        });
      }
    });

    const products = Array.from(productsMap.values());
    connection.release();
    return NextResponse.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const connection = await createConnection();
    const [rows] = await connection.query(`
    SELECT
      p.id AS product_id,
      p.name AS product,
      p.model,
      p.category,
      b.name AS brand,
      p.other_terms,
      pv.qty_per_box AS qtyPerBox,
      pv.id AS variant_id,
      s.name AS supplier,
      pv.unit_price AS unit,
      CASE WHEN pv.qty_per_box IS NOT NULL THEN (pv.unit_price / pv.qty_per_box) ELSE pv.unit_price END AS per_piece,
      CASE WHEN pv.qty_per_box IS NOT NULL THEN ((pv.unit_price / pv.qty_per_box) * stl_data.purchase_qty) ELSE pv.unit_price * stl_data.purchase_qty END AS total_cost,
      stl_data.purchase_qty,
      DATE_FORMAT(stl_data.date, '%Y %M %d %h:%i %p') as date
    FROM products p
    LEFT JOIN product_variants pv ON p.id = pv.product_id
    LEFT JOIN brands b ON pv.brand_id = b.id
    LEFT JOIN suppliers s ON pv.supplier_id = s.id
    LEFT JOIN current_stock cs ON pv.id = cs.variant_id

    -- Aggregated purchase data
    LEFT JOIN (
      SELECT
        variant_id,
        SUM(quantity) AS purchase_qty,
        sl.created_at AS date
      FROM stock_log sl
      JOIN product_variants pv ON pv.id = sl.variant_id
      GROUP BY variant_id, DATE(sl.created_at)
    ) stl_data ON pv.id = stl_data.variant_id`);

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
        let unit = row.unit || 0;
        let purchase_qty = row.purchase_qty || 0;
        let date = row.date || "No Date";
        let total_cost = row.total_cost;
        product.subRows.push({
          id: row.variant_id,
          product: product.product,
          supplier: row.supplier,
          unit: unit,
          per_piece: row.per_piece,
          purchase_qty: purchase_qty,
          date: date,
          total_cost: total_cost
        });
      }
    });

    const products = Array.from(productsMap.values());
    connection.release();
    return NextResponse.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}