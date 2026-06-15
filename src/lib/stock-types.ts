// Stock type and unit of measure constants for inventory items

export const STOCK_TYPES = {
    COUNTED: 'counted',
    UNCOUNTED: 'uncounted',
    MEASURED: 'measured',
} as const;

export type StockType = typeof STOCK_TYPES[keyof typeof STOCK_TYPES];

export const STOCK_TYPE_OPTIONS = [
    { value: 'counted', label: 'Counted', description: 'Standard counted items' },
    { value: 'uncounted', label: 'Uncounted', description: 'Items pending count (e.g., pack of bolts)' },
    { value: 'measured', label: 'Measured', description: 'Items sold by measurement (e.g., wire per meter)' },
] as const;

export const UNITS_OF_MEASURE = [
    { value: 'pcs', label: 'Pieces', symbol: 'pcs' },
    { value: 'm', label: 'Meters', symbol: 'm' },
    { value: 'cm', label: 'Centimeters', symbol: 'cm' },
    { value: 'ft', label: 'Feet', symbol: 'ft' },
    { value: 'kg', label: 'Kilograms', symbol: 'kg' },
    { value: 'g', label: 'Grams', symbol: 'g' },
    { value: 'L', label: 'Liters', symbol: 'L' },
    { value: 'mL', label: 'Milliliters', symbol: 'mL' },
] as const;

export type UnitOfMeasure = typeof UNITS_OF_MEASURE[number]['value'];

// Helper function to get unit label by value
export function getUnitLabel(value: string): string {
    const unit = UNITS_OF_MEASURE.find(u => u.value === value);
    return unit?.label || value;
}

// Helper function to get unit symbol by value
export function getUnitSymbol(value: string): string {
    const unit = UNITS_OF_MEASURE.find(u => u.value === value);
    return unit?.symbol || value;
}

// Helper function to format stock with unit
export function formatStockWithUnit(stock: number, unit: string, stockType: StockType): string {
    if (stockType === 'uncounted') {
        return 'Needs Count';
    }

    const symbol = getUnitSymbol(unit);

    // For measured items, show decimals; for counted, show whole numbers
    if (stockType === 'measured') {
        return `${stock.toFixed(2)} ${symbol}`;
    }

    return `${Math.floor(stock)} ${symbol}`;
}
