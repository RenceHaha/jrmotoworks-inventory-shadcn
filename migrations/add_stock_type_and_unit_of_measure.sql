-- Migration: Add stock_type and unit_of_measure support for uncounted/measured items
-- Created: 2025-01-11
-- Description: Adds support for uncounted items (like packs of bolts) and measured items (like wire per meter)

-- Step 1: Add stock_type column to products table
-- Values: 'counted' (default), 'uncounted' (needs counting), 'measured' (sold by unit)
ALTER TABLE products 
ADD COLUMN stock_type ENUM('counted', 'uncounted', 'measured') DEFAULT 'counted' AFTER category;

-- Step 2: Add unit_of_measure column to products table
-- Common units: pcs (pieces), m (meters), kg (kilograms), L (liters), ft (feet)
ALTER TABLE products 
ADD COLUMN unit_of_measure VARCHAR(20) DEFAULT 'pcs' AFTER stock_type;

-- Step 3: Modify quantity columns from INT to DECIMAL for measured items support
-- Using DECIMAL(10,2) allows up to 99,999,999.99 units with 2 decimal places

ALTER TABLE stock_log 
MODIFY COLUMN quantity DECIMAL(10,2) NOT NULL;

ALTER TABLE sales_log 
MODIFY COLUMN sold_qty DECIMAL(10,2) NOT NULL;

ALTER TABLE remove_log 
MODIFY COLUMN removed_qty DECIMAL(10,2) NOT NULL;

-- Step 4: Update the current_stock view to handle decimals properly
DROP VIEW IF EXISTS current_stock;

CREATE VIEW current_stock AS
SELECT 
    pv.id AS variant_id,
    COALESCE(
        (SELECT SUM(sl.quantity) FROM stock_log sl WHERE sl.variant_id = pv.id), 0
    ) - COALESCE(
        (SELECT SUM(sll.sold_qty) FROM sales_log sll WHERE sll.variant_id = pv.id), 0
    ) - COALESCE(
        (SELECT SUM(rl.removed_qty) FROM remove_log rl WHERE rl.variant_id = pv.id), 0
    ) AS stock
FROM product_variants pv;
