import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const connection = await createConnection();
    const body = req.json()
    const {dateStart, dateEnd} = body
    const [rows] = await connection.query(`
    SELECT
		p.id AS product_id,
      	p.name AS product,
      	p.model,
      	p.category,
      	b.name AS brand,
      	p.other_terms,
      	p.qty_per_box AS qtyPerBox,
      	pv.id AS variant_id,
      	s.name AS supplier,
        SUM(sold_qty) AS sold_qty,
        pv.unit_price,
        sl.selling_price,
      	(sl.selling_price * sold_qty) AS total_sales,
        (sl.sold_qty * (pv.unit_price / CASE WHEN p.qty_per_box IS NOT NULL THEN p.qty_per_box ELSE 1 END)) AS cogs,
        (sl.selling_price * sold_qty) - ((pv.unit_price / CASE WHEN p.qty_per_box IS NOT NULL THEN p.qty_per_box ELSE 1 END) * sold_qty)AS income,
        sl.created_at AS date
      FROM sales_log sl
      JOIN product_variants pv ON pv.id = sl.variant_id
      JOIN products p ON p.id = pv.product_id
      LEFT JOIN brands b ON b.id = p.brand_id
      LEFT JOIN suppliers s ON s.id = pv.supplier_id
      JOIN current_stock cs ON cs.variant_id = sl.variant_id
    
    ${dateEnd ? 'WHERE DATE(sl.created_at) BETWEEN DATE(?) AND DATE(?)' //if dateEnd is defined then return a date ranged data
    : dateStart ? 'WHERE DATE(sl.created_at) = DATE(?)'  //if dateStart is defined then return the purchases during that date
    : 'WHERE DATE(sl.created_at) = DATE(CURRENT_DATE)'} 
    GROUP BY sl.variant_id, DATE(sl.created_at)`); //by default return the recent purchases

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
        let selling = row.selling_price || 0;
        let unit = row.unit_price || 0;
        let sold = row.sold_qty || 0;
        let date = row.date || "No Date";   
        let total_sales = row.total_sales;
        let income = row.income || 0;
        let cogs = row.cogs || 0;
        product.subRows.push({
          id: row.variant_id,
          product: product.product,
          supplier: row.supplier,
          unit: unit,
          selling: selling,
          sold: sold,
          date: date,
          total_sales: total_sales,
          cogs: cogs,
          income: income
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
      	p.qty_per_box AS qtyPerBox,
      	pv.id AS variant_id,
      	s.name AS supplier,
        SUM(sold_qty) AS sold_qty,
        pv.unit_price,
        sl.selling_price,
      	(sl.selling_price * sold_qty) AS total_sales,
        (sl.sold_qty * (pv.unit_price / CASE WHEN p.qty_per_box IS NOT NULL THEN p.qty_per_box ELSE 1 END)) AS cogs,
        (sl.selling_price * sold_qty) - ((pv.unit_price / CASE WHEN p.qty_per_box IS NOT NULL THEN p.qty_per_box ELSE 1 END) * sold_qty)AS income,
        sl.created_at AS date
      FROM sales_log sl
      JOIN product_variants pv ON pv.id = sl.variant_id
      JOIN products p ON p.id = pv.product_id
      LEFT JOIN brands b ON b.id = p.brand_id
      LEFT JOIN suppliers s ON s.id = pv.supplier_id
      JOIN current_stock cs ON cs.variant_id = sl.variant_id
      GROUP BY sl.variant_id, DATE(sl.created_at)`);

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
        let selling = row.selling_price || 0;
        let unit = row.unit_price || 0;
        let sold = row.sold_qty || 0;
        let date = row.date || "No Date";
        let total_sales = row.total_sales;
        let income = row.income || 0;
        let cogs = row.cogs || 0;
        product.subRows.push({
          id: row.variant_id,
          product: product.product,
          supplier: row.supplier,
          unit: unit,
          selling: selling,
          sold: sold,
          date: date,
          total_sales: total_sales,
          cogs : cogs,
          income : income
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