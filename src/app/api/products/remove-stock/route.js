import { createConnection } from '@/lib/db';
import { NextResponse } from 'next/server';
import { getSessionUser, getInventoryUserId } from "@/lib/auth";

export async function POST(req) {
  const body = await req.json();
  const {
    id,
    quantity, // Changed from removeQuantity to match dialog
  } = body;

  // Also support removeQuantity for backwards compatibility
  const removeQuantity = quantity || body.removeQuantity;

  let connection;
  try {
    // Get the logged-in user's inventory user ID
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const inventoryUserId = getInventoryUserId(sessionUser);

    connection = await createConnection();
    await connection.beginTransaction();

    if (!id) {
      return NextResponse.json({ error: "Variant id is required" }, { status: 400 });
    }

    if (!removeQuantity) {
      return NextResponse.json({ error: "Number of qty to removed is required" }, { status: 400 });
    }

    const [currentStock] = await connection.query(`
      SELECT cs.variant_id, cs.stock, p.name as productName
      FROM current_stock cs 
      LEFT JOIN product_variants pv ON cs.variant_id = pv.id 
      LEFT JOIN products p ON pv.product_id = p.id
      WHERE cs.variant_id = ? AND p.user_id = ?`,
      [id, inventoryUserId]
    )

    if (!currentStock || currentStock.length === 0) {
      await connection.rollback();
      connection.release();
      return NextResponse.json({ message: "Variant not found" }, { status: 404 });
    }

    if (currentStock[0].stock >= removeQuantity) {
      await connection.query(
        `INSERT INTO remove_log (variant_id, removed_qty) VALUES (?,?)`,
        [id, removeQuantity]
      )
    } else {
      await connection.rollback();
      connection.release();
      return NextResponse.json({ message: "You can't remove a number of stock greater than the stock level" }, { status: 400 })
    }

    const activityRecord = {
      action: 'remove_stock',
      variant_id: id,
      product_name: currentStock[0].productName,
      quantity_removed: removeQuantity,
      actor_id: sessionUser.userId,
      actor_name: sessionUser.username
    };

    await connection.query(
      'INSERT INTO activity_history (record, user_id) VALUES (?, ?)',
      [JSON.stringify(activityRecord), inventoryUserId]
    );

    await connection.commit();
    connection.release();
    return NextResponse.json({ message: `${removeQuantity} stocks removed successfully` }, { status: 201 });

  } catch (error) {
    console.error("Error removing product:", error);
    if (connection) {
      await connection.rollback();
      connection.release();
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
