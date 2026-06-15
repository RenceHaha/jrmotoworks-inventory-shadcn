'use client';

import React, { useState } from 'react';
import {
  PackagePlus,
  PlusCircle,
  Trash2,
  Pencil,
  PackageMinus,
  Package,
  ShoppingCart,
  Ban,
  TrendingUp,
  TrendingDown,
  ChevronDown,
  Clock,
  Tag,
  DollarSign,
  User,
  Hash,
  Boxes,
  ArrowRight,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

interface CartItemRecord {
  product: string;
  qty: number;
  price: number;
  subtotal: number;
}

interface ActivityRecord {
  action: string;
  product_id?: number;
  product_name?: string;
  variant_id?: number;
  quantity_added?: number;
  quantity_removed?: number;
  quantity_sold?: number;
  selling_price?: number;
  unit_price?: number;
  total_amount?: number;
  supplier?: string;
  changes_summary?: string;
  old_values?: Record<string, unknown>;
  new_values?: Record<string, unknown>;
  variant_details?: Record<string, unknown>;
  // Cart checkout fields
  items?: CartItemRecord[];
  item_count?: number;
  // Stock adjustment fields
  adjustment?: number;
  previous_stock?: number;
  new_stock?: number;
  reason?: string;
  description?: string;
  adjustment_type?: string;
  // Actor info
  actor_id?: number;
  actor_name?: string;
  [key: string]: string | number | Record<string, unknown> | CartItemRecord[] | undefined;
}

interface ActivityLogProps {
  data: {
    id: number;
    record: ActivityRecord;
    date: string;
  };
}

// Color configurations for different action types
const actionConfig: { [key: string]: { icon: React.ElementType; color: string; bgColor: string; borderColor: string; gradientFrom: string; gradientTo: string; label: string; description: string } } = {
  add_product: { icon: PackagePlus, color: 'text-emerald-600', bgColor: 'bg-emerald-50', borderColor: 'border-emerald-200', gradientFrom: 'from-emerald-50', gradientTo: 'to-emerald-100/50', label: 'New Product', description: 'A new product was added to the inventory' },
  add_variant: { icon: PlusCircle, color: 'text-emerald-600', bgColor: 'bg-emerald-50', borderColor: 'border-emerald-200', gradientFrom: 'from-emerald-50', gradientTo: 'to-emerald-100/50', label: 'New Variant', description: 'A new variant was created for a product' },
  add_stock: { icon: TrendingUp, color: 'text-blue-600', bgColor: 'bg-blue-50', borderColor: 'border-blue-200', gradientFrom: 'from-blue-50', gradientTo: 'to-blue-100/50', label: 'Stock Added', description: 'Stock was added to the inventory' },
  remove_stock: { icon: TrendingDown, color: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-200', gradientFrom: 'from-orange-50', gradientTo: 'to-orange-100/50', label: 'Stock Removed', description: 'Stock was removed from inventory' },
  remove_product: { icon: Trash2, color: 'text-red-600', bgColor: 'bg-red-50', borderColor: 'border-red-200', gradientFrom: 'from-red-50', gradientTo: 'to-red-100/50', label: 'Removed', description: 'A product was removed from catalog' },
  remove_variant: { icon: PackageMinus, color: 'text-red-600', bgColor: 'bg-red-50', borderColor: 'border-red-200', gradientFrom: 'from-red-50', gradientTo: 'to-red-100/50', label: 'Variant Removed', description: 'A variant was removed from a product' },
  edit_product: { icon: Pencil, color: 'text-violet-600', bgColor: 'bg-violet-50', borderColor: 'border-violet-200', gradientFrom: 'from-violet-50', gradientTo: 'to-violet-100/50', label: 'Updated', description: 'Product details were updated' },
  edit_variant: { icon: Pencil, color: 'text-violet-600', bgColor: 'bg-violet-50', borderColor: 'border-violet-200', gradientFrom: 'from-violet-50', gradientTo: 'to-violet-100/50', label: 'Updated', description: 'Variant details were updated' },
  disable_product: { icon: Ban, color: 'text-gray-600', bgColor: 'bg-gray-100', borderColor: 'border-gray-300', gradientFrom: 'from-gray-50', gradientTo: 'to-gray-100/50', label: 'Disabled', description: 'A product was disabled from catalog' },
  disable_variant: { icon: Ban, color: 'text-gray-600', bgColor: 'bg-gray-100', borderColor: 'border-gray-300', gradientFrom: 'from-gray-50', gradientTo: 'to-gray-100/50', label: 'Disabled', description: 'A variant was disabled' },
  record_sale: { icon: ShoppingCart, color: 'text-green-600', bgColor: 'bg-green-50', borderColor: 'border-green-200', gradientFrom: 'from-green-50', gradientTo: 'to-green-100/50', label: 'Sale', description: 'A sale was recorded' },
  checkout: { icon: ShoppingCart, color: 'text-green-600', bgColor: 'bg-green-50', borderColor: 'border-green-200', gradientFrom: 'from-green-50', gradientTo: 'to-green-100/50', label: 'Checkout', description: 'A cart checkout was completed' },
  adjust_stock: { icon: Package, color: 'text-amber-600', bgColor: 'bg-amber-50', borderColor: 'border-amber-200', gradientFrom: 'from-amber-50', gradientTo: 'to-amber-100/50', label: 'Adjusted', description: 'Stock was adjusted to match physical count' },
  default: { icon: Package, color: 'text-gray-600', bgColor: 'bg-gray-100', borderColor: 'border-gray-300', gradientFrom: 'from-gray-50', gradientTo: 'to-gray-100/50', label: 'Activity', description: 'An activity was recorded' },
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "PHP",
  }).format(amount);
};

const getTitle = (record: ActivityRecord): string => {
  if (record.action === 'checkout' && record.item_count) {
    return `Checkout: ${record.item_count} item${record.item_count > 1 ? 's' : ''}`;
  }
  const productName = record.product_name || 'Unknown product';
  return productName;
};

const getSubtitle = (record: ActivityRecord): string | null => {
  const action = record.action;

  switch (action) {
    case 'add_product':
      return 'Product added to inventory';
    case 'add_variant':
      return 'New variant created';
    case 'add_stock':
      return `+${record.quantity_added} unit${(record.quantity_added || 0) > 1 ? 's' : ''} added`;
    case 'remove_stock':
      return `-${record.quantity_removed} unit${(record.quantity_removed || 0) > 1 ? 's' : ''} removed`;
    case 'edit_product':
    case 'edit_variant':
      return record.changes_summary || 'Details updated';
    case 'disable_product':
    case 'disable_variant':
      return 'Deactivated from catalog';
    case 'remove_variant':
      return 'Variant removed from product';
    case 'record_sale':
      return `${record.quantity_sold} unit${(record.quantity_sold || 0) > 1 ? 's' : ''} sold`;
    case 'checkout':
      if (record.items && record.items.length > 0) {
        const firstItem = record.items[0];
        if (record.items.length === 1) {
          return `${firstItem.qty}x ${firstItem.product}`;
        }
        return `${firstItem.qty}x ${firstItem.product} + ${record.items.length - 1} more`;
      }
      return 'Cart checkout completed';
    case 'adjust_stock':
      if (record.adjustment !== undefined) {
        const adj = record.adjustment;
        return adj > 0
          ? `+${adj} unit${adj > 1 ? 's' : ''} (${record.previous_stock} → ${record.new_stock})`
          : `${adj} unit${Math.abs(adj) > 1 ? 's' : ''} (${record.previous_stock} → ${record.new_stock})`;
      }
      return 'Stock adjusted';
    default:
      return null;
  }
};

const getAmount = (record: ActivityRecord): string | null => {
  if (record.action === 'record_sale' && record.total_amount) {
    return formatCurrency(record.total_amount);
  }
  if (record.action === 'checkout' && record.total_amount) {
    return formatCurrency(record.total_amount);
  }
  if (record.action === 'add_stock' && record.selling_price) {
    return formatCurrency(record.selling_price);
  }
  return null;
};

// Format field name to be human readable
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const formatFieldName = (key: string): string => {
  return key
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .trim();
};

// Format field value for display
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const formatFieldValue = (value: unknown): string => {
  if (value === null || value === undefined) return 'N/A';
  if (typeof value === 'number') {
    // Check if it looks like a currency value
    if (value >= 100 || String(value).includes('.')) {
      return formatCurrency(value);
    }
    return String(value);
  }
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'object') return JSON.stringify(value, null, 2);
  return String(value);
};

// Detail item component for clean rendering
const DetailItem = ({ icon: Icon, label, value, className = '' }: { icon: React.ElementType; label: string; value: string | number; className?: string }) => (
  <div className="flex items-center gap-2.5 py-2">
    <div className="flex items-center justify-center w-7 h-7 rounded-md bg-white/80 shadow-sm">
      <Icon size={14} className="text-gray-500" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">{label}</p>
      <p className={`text-sm font-medium text-gray-900 truncate ${className}`}>{value}</p>
    </div>
  </div>
);

// Dialog detail row component - kept for potential future use
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const DialogDetailRow = ({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) => (
  <div className="flex justify-between items-start py-2.5 border-b border-gray-50 last:border-0">
    <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</span>
    <span className={`text-sm font-medium text-right max-w-[60%] break-words ${highlight ? 'text-emerald-600' : 'text-gray-900'}`}>
      {value}
    </span>
  </div>
);

// Changes comparison component
const ChangesComparison = ({ oldValues, newValues }: { oldValues?: Record<string, unknown>; newValues?: Record<string, unknown> }) => {
  if (!oldValues || !newValues) return null;

  const changedKeys = Object.keys(newValues).filter(key =>
    JSON.stringify(oldValues[key]) !== JSON.stringify(newValues[key])
  );

  if (changedKeys.length === 0) return null;

  return (
    <div className="mt-3 pt-3 border-t border-gray-100">
      <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium mb-2">Changes Made</p>
      <div className="space-y-2">
        {changedKeys.map(key => (
          <div key={key} className="flex items-center gap-2 text-xs bg-white/60 rounded-lg px-3 py-2">
            <span className="font-medium text-gray-600 capitalize">{key.replace(/_/g, ' ')}:</span>
            <span className="text-red-500 line-through">{String(oldValues[key] ?? 'N/A')}</span>
            <ArrowRight size={12} className="text-gray-400" />
            <span className="text-green-600 font-medium">{String(newValues[key] ?? 'N/A')}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const ActivityLog: React.FC<ActivityLogProps> = ({ data }) => {
  const [isOpen, setIsOpen] = useState(false);
  const action = data.record?.action || 'default';
  const config = actionConfig[action] || actionConfig.default;
  const Icon = config.icon;
  const dateObj = new Date(data.date);
  const time = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  const fullDate = dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const title = data.record ? getTitle(data.record) : 'Unknown activity';
  const subtitle = data.record ? getSubtitle(data.record) : null;
  const amount = data.record ? getAmount(data.record) : null;
  const record = data.record;

  // Check if there are details to show
  const hasDetails = record && (
    record.product_id ||
    record.variant_id ||
    record.quantity_added ||
    record.quantity_removed ||
    record.quantity_sold ||
    record.selling_price ||
    record.unit_price ||
    record.total_amount ||
    record.supplier ||
    record.old_values ||
    record.new_values ||
    record.items || // Cart checkout items
    record.adjustment !== undefined // Stock adjustment
  );

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div
        className={`
          relative overflow-hidden rounded-xl border transition-all duration-300 ease-out
          ${isOpen
            ? `${config.borderColor} shadow-lg shadow-gray-100/50`
            : 'border-gray-100 hover:border-gray-200 hover:shadow-md hover:shadow-gray-100/50'
          }
        `}
      >
        <CollapsibleTrigger asChild>
          <button
            className={`
              w-full flex items-center gap-4 py-3.5 px-4 text-left
              transition-all duration-200 cursor-pointer
              ${isOpen ? `bg-gradient-to-r ${config.gradientFrom} ${config.gradientTo}` : 'bg-white hover:bg-gray-50/50'}
            `}
          >
            {/* Time */}
            <div className="text-xs text-muted-foreground w-14 shrink-0 font-mono">
              {time}
            </div>

            {/* Icon with pulse effect on hover */}
            <div className={`
              ${config.bgColor} rounded-xl p-2.5 shrink-0 
              transition-transform duration-200 group-hover:scale-105
              ${isOpen ? 'ring-2 ring-white shadow-md' : ''}
            `}>
              <Icon size={16} className={config.color} strokeWidth={2} />
            </div>

            {/* Content */}
            <div className="flex-grow min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-foreground truncate">{title}</p>
                <Badge
                  variant="secondary"
                  className={`
                    ${config.bgColor} ${config.color} text-[10px] font-semibold px-2 py-0.5 h-5 shrink-0
                    border ${config.borderColor}
                  `}
                >
                  {config.label}
                </Badge>
              </div>
              {subtitle && (
                <p className="text-xs text-muted-foreground mt-0.5 truncate">{subtitle}</p>
              )}
            </div>

            {/* Amount (if applicable) */}
            {amount && (
              <div className="text-right shrink-0 mr-2">
                <p className={`text-sm font-bold ${action === 'record_sale' ? 'text-green-600' : 'text-foreground'}`}>
                  {amount}
                </p>
              </div>
            )}

            {/* Expand indicator */}
            {hasDetails && (
              <div className={`
                shrink-0 p-1.5 rounded-full transition-all duration-300
                ${isOpen ? `${config.bgColor}` : 'bg-gray-100'}
              `}>
                <ChevronDown
                  size={14}
                  className={`
                    transition-transform duration-300 ease-out
                    ${isOpen ? `rotate-180 ${config.color}` : 'text-gray-400'}
                  `}
                />
              </div>
            )}
          </button>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className={`
            px-4 pb-4 pt-2 bg-gradient-to-b ${config.gradientFrom} to-white
            animate-in slide-in-from-top-2 duration-200
          `}>
            {/* Divider */}
            <div className={`h-px ${config.bgColor} mb-3`} />

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-1">
              {/* Product ID */}
              {record?.product_id && (
                <DetailItem icon={Hash} label="Product ID" value={`#${record.product_id}`} />
              )}

              {/* Variant ID */}
              {record?.variant_id && (
                <DetailItem icon={Tag} label="Variant ID" value={`#${record.variant_id}`} />
              )}

              {/* Quantity fields */}
              {record?.quantity_added && (
                <DetailItem icon={Boxes} label="Quantity Added" value={`+${record.quantity_added} units`} className="text-emerald-600" />
              )}
              {record?.quantity_removed && (
                <DetailItem icon={Boxes} label="Quantity Removed" value={`-${record.quantity_removed} units`} className="text-orange-600" />
              )}
              {record?.quantity_sold && (
                <DetailItem icon={Boxes} label="Quantity Sold" value={`${record.quantity_sold} units`} className="text-green-600" />
              )}

              {/* Price fields */}
              {record?.selling_price && (
                <DetailItem icon={DollarSign} label="Selling Price" value={formatCurrency(record.selling_price)} />
              )}
              {record?.unit_price && (
                <DetailItem icon={DollarSign} label="Unit Price" value={formatCurrency(record.unit_price)} />
              )}
              {record?.total_amount && (
                <DetailItem icon={DollarSign} label="Total Amount" value={formatCurrency(record.total_amount)} className="text-green-600 font-bold" />
              )}

              {/* Stock Adjustment fields */}
              {record?.adjustment !== undefined && (
                <DetailItem
                  icon={Boxes}
                  label="Adjustment"
                  value={record.adjustment > 0 ? `+${record.adjustment} units` : `${record.adjustment} units`}
                  className={record.adjustment > 0 ? 'text-emerald-600' : 'text-red-600'}
                />
              )}
              {record?.previous_stock !== undefined && record?.new_stock !== undefined && (
                <DetailItem icon={ArrowRight} label="Stock Change" value={`${record.previous_stock} → ${record.new_stock}`} />
              )}
              {record?.reason && (
                <DetailItem icon={Tag} label="Reason" value={record.reason} />
              )}

              {/* Performed by */}
              {record?.actor_name && (
                <DetailItem icon={User} label="Performed By" value={record.actor_name} />
              )}

              {/* Supplier */}
              {record?.supplier && (
                <DetailItem icon={Tag} label="Supplier" value={record.supplier} />
              )}
            </div>

            {/* Cart Items for checkout action */}
            {action === 'checkout' && record?.items && record.items.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium mb-2">Items Purchased</p>
                <div className="space-y-2">
                  {record.items.map((item, index) => (
                    <div key={index} className="flex items-center justify-between bg-white/60 rounded-lg px-3 py-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-gray-500 bg-gray-100 rounded px-1.5 py-0.5">
                          {item.qty}x
                        </span>
                        <span className="text-sm font-medium text-gray-700">{item.product}</span>
                      </div>
                      <span className="text-sm font-medium text-green-600">
                        {formatCurrency(item.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>
                {record.total_amount && (
                  <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-200">
                    <span className="text-sm font-semibold text-gray-600">Total</span>
                    <span className="text-base font-bold text-green-600">{formatCurrency(record.total_amount)}</span>
                  </div>
                )}
              </div>
            )}

            {/* Changes comparison for edit actions */}
            {(action === 'edit_product' || action === 'edit_variant') && (
              <ChangesComparison oldValues={record?.old_values} newValues={record?.new_values} />
            )}

            {/* Changes summary if available */}
            {record?.changes_summary && (action === 'edit_product' || action === 'edit_variant') && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium mb-1">Summary</p>
                <p className="text-sm text-gray-700 bg-white/60 rounded-lg px-3 py-2">
                  {record.changes_summary}
                </p>
              </div>
            )}
            {/* Full date and time */}
            <p className="text-[11px] text-gray-500 uppercase tracking-wide font-mono mt-3 flex items-center gap-2"><span><Clock size={12} /></span>{fullDate} | {time}</p>
          </div>

        </CollapsibleContent>
      </div>
    </Collapsible>
  );
};

export default ActivityLog;