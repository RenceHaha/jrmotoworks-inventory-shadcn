-- Migration: Add qty_per_box and brand_id to product_variants table
-- Run this SQL on your database

-- Step 1: Add qty_per_box column to product_variants
ALTER TABLE product_variants ADD COLUMN qty_per_box INT DEFAULT NULL;

-- Step 2: Add brand_id column to product_variants
ALTER TABLE product_variants ADD COLUMN brand_id INT DEFAULT NULL;

-- Step 3: Copy existing qty_per_box from products to all their variants
UPDATE product_variants pv 
  JOIN products p ON pv.product_id = p.id 
  SET pv.qty_per_box = p.qty_per_box
  WHERE p.qty_per_box IS NOT NULL;

-- Step 4: Copy existing brand_id from products to all their variants
UPDATE product_variants pv 
  JOIN products p ON pv.product_id = p.id 
  SET pv.brand_id = p.brand_id
  WHERE p.brand_id IS NOT NULL;

-- Step 5: Drop the columns from products table (now stored on variants)
ALTER TABLE products DROP COLUMN qty_per_box;
ALTER TABLE products DROP COLUMN brand_id;
