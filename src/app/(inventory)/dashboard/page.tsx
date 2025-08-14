import React from "react"
import { Vault} from "lucide-react"
import { Card } from "@/components/ui/card"
import CustomProgress from "@/components/custom/custom-progress";
import CustomProgressLabels from "@/components/custom/custom-progress-labels";
// import { CustomCalendarInput } from "@/components/custom/custom-calendar-input";
import { createConnection } from "@/lib/db";

type InventoryData = {
  out_of_stock: number;
  low_stock: number;
  in_stock: number;
  total_products: number;
  inventoryValue: number;
}

async function getData() {
  try {
    const connection = await createConnection();
    const [rows] = await connection.query(`
        SELECT
            SUM(CASE WHEN cs.stock = 0 THEN 1 ELSE 0 END) AS out_of_stock,
            SUM(CASE WHEN cs.stock BETWEEN 1 AND 10 THEN 1 ELSE 0 END) AS low_stock,
            SUM(CASE WHEN cs.stock > 10 THEN 1 ELSE 0 END) AS in_stock,
            (SELECT COUNT(*) FROM products WHERE is_active = 1) AS total_products
        FROM current_stock cs;
    `);
    
            const [rows2] = await connection.query(`
                SELECT
                    SUM(cs.stock * pv.selling_price) AS value
                FROM current_stock cs
                JOIN product_variants pv ON cs.variant_id = pv.id
            `);
            const inventoryValue = rows2[0];
            return [{
                out_of_stock: rows[0].out_of_stock,
                low_stock: rows[0].low_stock,
                in_stock: rows[0].in_stock,
                total_products: rows[0].total_products,
                inventoryValue: inventoryValue.value,
            }]
  } catch (error) {
    console.error("Error fetching users:", error);
    // In a real app, you'd want to handle this error more gracefully
    return [];
  }
}

export default async function DashboardPage() {

  const inventoryData = await getData() as InventoryData[];

  const value = inventoryData[0].inventoryValue;
  const nop = inventoryData[0].total_products;
  const instock = inventoryData[0].in_stock;
  const lowstock = inventoryData[0].low_stock;
  const outofstock = inventoryData[0].out_of_stock;

  return (
    <div className="flex flex-col space-y-6">
      <Card className="px-5 py-2 flex flex-row items-center flex-wrap">
        <div className="border-r pr-5 w-fit">
          <div className="flex gap-1.5 text-xs font-medium mt-2 items-center">
            <Vault width={16} height={16} />
            <p>Total Inventory Value</p>
          </div>
          <h1 className="font-bold text-3xl mt-1"><span className="text-slate-400">₱</span>{value}</h1>
        </div>
        <div className="my-2 flex-1">
          <div className='flex items-center gap-2'>
              <span className='text-xl font-medium'>{nop}</span>
              <p className='text-sm items-center font-light text-gray-700'>Products</p>
          </div>
          <div className='w-full h-2 rounded-xl flex gap-1 mt-3'>
            <CustomProgress nop={nop} value={instock} label="In Stock" className="bg-green-400"/>
            <CustomProgress nop={nop} value={lowstock} label="Low Stock" className="bg-yellow-400"/>
            <CustomProgress nop={nop} value={outofstock} label="Out of Stock" className="bg-red-500"/>
          </div>
          <div className='flex gap-5 mt-2 text-xs flex-wrap'>
            <CustomProgressLabels label="In Stock" value={instock} className="bg-green-400"/>
            <CustomProgressLabels label="Low Stock" value={lowstock} className="bg-yellow-400"/>
            <CustomProgressLabels label="Out of Stock" value={outofstock} className="bg-red-500"/>
          </div>
        </div>
      </Card>
      
      {/* <CustomCalendarInput /> */}
    </div>
  )
}
