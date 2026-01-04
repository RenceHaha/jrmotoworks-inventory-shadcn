import { createConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import { getSessionUser, getInventoryUserId } from "@/lib/auth";
import * as xlsx from "xlsx";

function cleanName(name) {
    if (!name) return "";
    return name.toString().toLowerCase().replace(/\s+/g, '').trim();
}

function parseNumber(value) {
    if (value === null || value === undefined || value === "") return null;
    const num = parseFloat(value);
    return isNaN(num) ? null : num;
}

function parseQtyPerBox(value) {
    if (!value) return null;
    // Handle formats like "24/box", "36/box", or just numbers
    const str = value.toString();
    const match = str.match(/(\d+)/);
    return match ? parseInt(match[1]) : null;
}

export async function POST(req) {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const inventoryUserId = getInventoryUserId(sessionUser);

    let connection;
    try {
        const formData = await req.formData();
        const file = formData.get("file");
        const sheetName = formData.get("sheetName") || null;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        // Read file buffer
        const buffer = Buffer.from(await file.arrayBuffer());
        const workbook = xlsx.read(buffer, { type: "buffer" });

        // Use specified sheet or first sheet
        const targetSheet = sheetName || workbook.SheetNames[0];
        if (!workbook.SheetNames.includes(targetSheet)) {
            return NextResponse.json({
                error: `Sheet "${targetSheet}" not found. Available: ${workbook.SheetNames.join(", ")}`
            }, { status: 400 });
        }

        const worksheet = workbook.Sheets[targetSheet];
        const rawData = xlsx.utils.sheet_to_json(worksheet, { header: 1, defval: "" });

        if (rawData.length < 2) {
            return NextResponse.json({ error: "File is empty or has no data rows" }, { status: 400 });
        }

        // Get headers (first row)
        const headers = rawData[0].map(h => h.toString().toLowerCase().trim());
        const dataRows = rawData.slice(1);

        // Map column indices
        const colIndex = {
            product: headers.findIndex(h => h.includes("product")),
            sellingPrice: headers.findIndex(h => h.includes("selling") && h.includes("price")),
            unitPrice: headers.findIndex(h => h.includes("unit") && h.includes("price")),
            model: headers.findIndex(h => h.includes("model") || h.includes("motor")),
            brand: headers.findIndex(h => h.includes("brand")),
            supplier: headers.findIndex(h => h.includes("supplier")),
            qtyInHand: headers.findIndex(h => h.includes("qty") && h.includes("hand")),
            qtySold: headers.findIndex(h => h.includes("qty") && h.includes("sold")),
            qtyPerBox: headers.findIndex(h => h.includes("qty") && h.includes("box")),
            otherTerm: headers.findIndex(h => h.includes("other") && (h.includes("term") || h.includes("terms")))
        };

        if (colIndex.product === -1) {
            return NextResponse.json({
                error: "Could not find PRODUCT column in the file"
            }, { status: 400 });
        }

        // Determine category based on sheet name
        const category = targetSheet.toLowerCase().includes("oil") ? "Oils" : "Parts";

        connection = await createConnection();
        await connection.beginTransaction();

        // Cache for brands and suppliers to avoid repeated lookups
        const brandCache = new Map();
        const supplierCache = new Map();

        // Group rows by product name to handle multiple variants
        const productGroups = new Map();

        for (const row of dataRows) {
            const productName = row[colIndex.product]?.toString().trim();
            if (!productName || productName === "" || productName === "-" || productName === "--") {
                continue; // Skip empty rows
            }

            const rowData = {
                productName,
                sellingPrice: parseNumber(row[colIndex.sellingPrice]),
                unitPrice: parseNumber(row[colIndex.unitPrice]),
                model: colIndex.model >= 0 ? row[colIndex.model]?.toString().trim() || null : null,
                brand: colIndex.brand >= 0 ? row[colIndex.brand]?.toString().trim() || null : null,
                supplier: colIndex.supplier >= 0 ? row[colIndex.supplier]?.toString().trim() || null : null,
                qtyInHand: parseNumber(row[colIndex.qtyInHand]) || 0,
                qtySold: parseNumber(row[colIndex.qtySold]) || 0,
                qtyPerBox: parseQtyPerBox(row[colIndex.qtyPerBox]),
                otherTerm: colIndex.otherTerm >= 0 ? row[colIndex.otherTerm]?.toString().trim() || null : null
            };

            // Skip rows without selling price
            if (!rowData.sellingPrice) {
                continue;
            }

            // Group by product name and variant key (selling price + unit price + supplier)
            const variantKey = `${rowData.sellingPrice}_${rowData.unitPrice}_${rowData.supplier}`;

            if (!productGroups.has(productName)) {
                productGroups.set(productName, {
                    productData: rowData,
                    variants: new Map()
                });
            }

            const group = productGroups.get(productName);
            if (!group.variants.has(variantKey)) {
                group.variants.set(variantKey, rowData);
            } else {
                // Add quantities to existing variant
                const existing = group.variants.get(variantKey);
                existing.qtyInHand += rowData.qtyInHand;
                existing.qtySold += rowData.qtySold;
            }
        }

        let productsCreated = 0;
        let variantsCreated = 0;
        let errors = [];

        // Process each product group
        for (const [productName, group] of productGroups) {
            try {
                const productData = group.productData;

                // Check if product already exists
                const [existingProducts] = await connection.query(
                    'SELECT id FROM products WHERE LOWER(name) = LOWER(?) AND user_id = ? AND is_active = 1',
                    [productName, inventoryUserId]
                );

                let productId;
                if (existingProducts.length > 0) {
                    productId = existingProducts[0].id;
                } else {
                    // Insert product (brand_id and qty_per_box moved to variants)
                    const [insertProductResult] = await connection.query(
                        'INSERT INTO products (name, category, model, other_terms, user_id) VALUES (?, ?, ?, ?, ?)',
                        [
                            productName,
                            category,
                            productData.model,
                            productData.otherTerm,
                            inventoryUserId
                        ]
                    );
                    productId = insertProductResult.insertId;
                    productsCreated++;
                }

                // Process each variant
                for (const [_, variantData] of group.variants) {
                    // Handle Brand per variant
                    let brandId = null;
                    if (variantData.brand) {
                        const cleanedBrand = cleanName(variantData.brand);

                        if (brandCache.has(cleanedBrand)) {
                            brandId = brandCache.get(cleanedBrand);
                        } else {
                            const [brandRows] = await connection.query(
                                'SELECT id, name FROM brands WHERE user_id = ?',
                                [inventoryUserId]
                            );
                            const existingBrand = brandRows.find(b => cleanName(b.name) === cleanedBrand);

                            if (existingBrand) {
                                brandId = existingBrand.id;
                            } else {
                                const [insertResult] = await connection.query(
                                    'INSERT INTO brands (name, user_id) VALUES (?, ?)',
                                    [variantData.brand, inventoryUserId]
                                );
                                brandId = insertResult.insertId;
                            }
                            brandCache.set(cleanedBrand, brandId);
                        }
                    }

                    // Handle Supplier
                    let supplierId = null;
                    if (variantData.supplier) {
                        const cleanedSupplier = cleanName(variantData.supplier);

                        if (supplierCache.has(cleanedSupplier)) {
                            supplierId = supplierCache.get(cleanedSupplier);
                        } else {
                            const [supplierRows] = await connection.query(
                                'SELECT id, name FROM suppliers WHERE user_id = ?',
                                [inventoryUserId]
                            );
                            const existingSupplier = supplierRows.find(s => cleanName(s.name) === cleanedSupplier);

                            if (existingSupplier) {
                                supplierId = existingSupplier.id;
                            } else {
                                const [insertResult] = await connection.query(
                                    'INSERT INTO suppliers (name, user_id) VALUES (?, ?)',
                                    [variantData.supplier, inventoryUserId]
                                );
                                supplierId = insertResult.insertId;
                            }
                            supplierCache.set(cleanedSupplier, supplierId);
                        }
                    }

                    // Check if variant already exists
                    const [existingVariants] = await connection.query(
                        'SELECT id FROM product_variants WHERE product_id = ? AND selling_price = ? AND unit_price = ? AND (supplier_id = ? OR (supplier_id IS NULL AND ? IS NULL)) AND is_active = 1',
                        [productId, variantData.sellingPrice, variantData.unitPrice || 0, supplierId, supplierId]
                    );

                    let variantId;
                    if (existingVariants.length > 0) {
                        variantId = existingVariants[0].id;
                    } else {
                        // Insert variant with qty_per_box and brand_id
                        const [insertVariantResult] = await connection.query(
                            'INSERT INTO product_variants (product_id, supplier_id, selling_price, unit_price, qty_per_box, brand_id) VALUES (?, ?, ?, ?, ?, ?)',
                            [productId, supplierId, variantData.sellingPrice, variantData.unitPrice || 0, variantData.qtyPerBox, brandId]
                        );
                        variantId = insertVariantResult.insertId;
                        variantsCreated++;
                    }

                    // Insert stock_log if qtyInHand > 0 (purchases/stock received)
                    if (variantData.qtyInHand > 0) {
                        await connection.query(
                            'INSERT INTO stock_log (variant_id, quantity, user_id) VALUES (?, ?, ?)',
                            [variantId, variantData.qtyInHand, inventoryUserId]
                        );
                    }

                    // Insert sales_log if qtySold > 0
                    if (variantData.qtySold > 0) {
                        await connection.query(
                            'INSERT INTO sales_log (variant_id, selling_price, sold_qty, user_id) VALUES (?, ?, ?, ?)',
                            [variantId, variantData.sellingPrice, variantData.qtySold, inventoryUserId]
                        );
                    }
                    console.log(_);
                }
            } catch (err) {
                errors.push(`Error processing "${productName}": ${err.message}`);
            }
        }

        // Log activity
        const activityRecord = {
            action: 'import_products',
            sheet_name: targetSheet,
            products_created: productsCreated,
            variants_created: variantsCreated,
            total_products_in_file: productGroups.size,
            actor_id: sessionUser.userId,
            actor_name: sessionUser.username
        };

        await connection.query(
            'INSERT INTO activity_history (record, user_id) VALUES (?, ?)',
            [JSON.stringify(activityRecord), inventoryUserId]
        );

        await connection.commit();
        connection.release();

        return NextResponse.json({
            success: true,
            message: "Import completed successfully",
            summary: {
                productsCreated,
                variantsCreated,
                totalProductsProcessed: productGroups.size,
                category,
                sheetName: targetSheet,
                errors: errors.length > 0 ? errors : undefined
            }
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
            connection.release();
        }
        console.error("Error importing products:", error);
        return NextResponse.json({
            error: "Failed to import products",
            message: error.message
        }, { status: 500 });
    }
}

// GET endpoint to get sheet names from a file
export async function GET(req) {
    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");

    if (action === "template") {
        // Return column template info
        return NextResponse.json({
            requiredColumns: ["PRODUCT", "SELLING PRICE"],
            optionalColumns: ["UNIT PRICE", "MOTOR MODEL", "BRAND", "SUPPLIER", "INVENTORY STOCK", "QTY/BOX", "OTHER TERM"],
            sheetNaming: "Name sheets 'PARTS' for parts category or 'OILS' for oils category"
        });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
