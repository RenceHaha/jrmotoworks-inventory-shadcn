import { RowData } from '@tanstack/react-table';

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface TableMeta<TData extends RowData> {
    refetch: () => void;
    // POS cart-specific properties (optional)
    addToCart?: (item: { variantId: number; productName: string; selling: number; quantity: number; stock: number }) => void;
    cart?: Array<{ variantId: number; productName: string; selling: number; quantity: number; stock: number }>;
  }
}