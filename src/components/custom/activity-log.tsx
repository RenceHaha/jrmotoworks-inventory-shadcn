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
  Eye,
  FileText,
  Calendar,
  Activity,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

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
  [key: string]: string | number | Record<string, unknown> | undefined;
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
  default: { icon: Package, color: 'text-gray-600', bgColor: 'bg-gray-100', borderColor: 'border-gray-300', gradientFrom: 'from-gray-50', gradientTo: 'to-gray-100/50', label: 'Activity', description: 'An activity was recorded' },
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "PHP",
  }).format(amount);
};

const getTitle = (record: ActivityRecord): string => {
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
    default:
      return null;
  }
};

const getAmount = (record: ActivityRecord): string | null => {
  if (record.action === 'record_sale' && record.total_amount) {
    return formatCurrency(record.total_amount);
  }
  if (record.action === 'add_stock' && record.selling_price) {
    return formatCurrency(record.selling_price);
  }
  return null;
};

// Format field name to be human readable
const formatFieldName = (key: string): string => {
  return key
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .trim();
};

// Format field value for display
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

// Dialog detail row component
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

// Full details dialog component
const ActivityDetailsDialog = ({
  data,
  config,
  title,
  fullDate,
  time
}: {
  data: ActivityLogProps['data'];
  config: typeof actionConfig[string];
  title: string;
  fullDate: string;
  time: string;
}) => {
  const record = data.record;
  const Icon = config.icon;

  // Get all keys from the record, excluding internal ones
  const displayKeys = Object.keys(record).filter(key =>
    !['action'].includes(key) && record[key] !== undefined && record[key] !== null
  );

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 text-xs font-medium text-gray-600 hover:text-gray-900 hover:bg-white/80 transition-all"
          onClick={(e) => e.stopPropagation()}
        >
          <Eye size={14} />
          View Full Details
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden">
        {/* Header with gradient */}
        <div className={`bg-gradient-to-r ${config.gradientFrom} ${config.gradientTo} px-6 pt-6 pb-4`}>
          <DialogHeader className="space-y-3">
            <div className="flex items-center gap-3">
              <div className={`${config.bgColor} rounded-xl p-3 ${config.borderColor} border shadow-sm`}>
                <Icon size={20} className={config.color} strokeWidth={2} />
              </div>
              <div>
                <Badge
                  variant="secondary"
                  className={`${config.bgColor} ${config.color} text-[10px] font-semibold px-2 py-0.5 border ${config.borderColor} mb-1`}
                >
                  {config.label}
                </Badge>
                <DialogTitle className="text-lg font-bold text-gray-900">{title}</DialogTitle>
              </div>
            </div>
            <DialogDescription className="text-sm text-gray-600">
              {config.description}
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Content */}
        <ScrollArea className="max-h-[50vh]">
          <div className="px-6 py-4 space-y-4">
            {/* Activity Info Section */}
            <div className="bg-gray-50/50 rounded-xl p-4 space-y-1">
              <div className="flex items-center gap-2 mb-3">
                <Activity size={14} className="text-gray-400" />
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Activity Information</span>
              </div>
              <DialogDetailRow label="Activity ID" value={`#${data.id}`} />
              <DialogDetailRow label="Action Type" value={formatFieldName(record.action)} />
              <div className="flex justify-between items-start py-2.5 border-b border-gray-100 last:border-0">
                <span className="text-xs text-gray-500 font-medium uppercase tracking-wide flex items-center gap-1.5">
                  <Calendar size={12} />
                  Timestamp
                </span>
                <span className="text-sm font-medium text-gray-900">{fullDate} at {time}</span>
              </div>
            </div>

            {/* Product Details Section */}
            {displayKeys.length > 0 && (
              <div className="bg-gray-50/50 rounded-xl p-4 space-y-1">
                <div className="flex items-center gap-2 mb-3">
                  <FileText size={14} className="text-gray-400" />
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Record Details</span>
                </div>
                {displayKeys
                  .filter(key => !['old_values', 'new_values', 'variant_details'].includes(key))
                  .map(key => {
                    const value = record[key];
                    const isHighlight = key.includes('price') || key.includes('amount') || key.includes('total');
                    return (
                      <DialogDetailRow
                        key={key}
                        label={formatFieldName(key)}
                        value={formatFieldValue(value)}
                        highlight={isHighlight}
                      />
                    );
                  })}
              </div>
            )}

            {/* Variant Details if present */}
            {record.variant_details && typeof record.variant_details === 'object' && (
              <div className="bg-blue-50/50 rounded-xl p-4 space-y-1">
                <div className="flex items-center gap-2 mb-3">
                  <Tag size={14} className="text-blue-400" />
                  <span className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Variant Details</span>
                </div>
                {Object.entries(record.variant_details as Record<string, unknown>).map(([key, value]) => (
                  <DialogDetailRow
                    key={key}
                    label={formatFieldName(key)}
                    value={formatFieldValue(value)}
                    highlight={key.includes('price')}
                  />
                ))}
              </div>
            )}

            {/* Changes Section for Edit Actions */}
            {(record.old_values || record.new_values) && (
              <div className="bg-violet-50/50 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <ArrowRight size={14} className="text-violet-400" />
                  <span className="text-xs font-semibold text-violet-600 uppercase tracking-wide">Changes Made</span>
                </div>
                {record.old_values && record.new_values && (
                  <div className="space-y-2">
                    {Object.keys(record.new_values).filter(key =>
                      JSON.stringify((record.old_values as Record<string, unknown>)?.[key]) !== JSON.stringify((record.new_values as Record<string, unknown>)?.[key])
                    ).map(key => (
                      <div key={key} className="bg-white/80 rounded-lg px-3 py-2.5 space-y-1">
                        <span className="text-xs font-medium text-gray-500 uppercase">{formatFieldName(key)}</span>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-red-500 line-through">{formatFieldValue((record.old_values as Record<string, unknown>)?.[key])}</span>
                          <ArrowRight size={14} className="text-gray-400 shrink-0" />
                          <span className="text-emerald-600 font-medium">{formatFieldValue((record.new_values as Record<string, unknown>)?.[key])}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100">
          <p className="text-[11px] text-gray-400 text-center">
            Activity logged on {fullDate} at {time}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const ActivityLog: React.FC<ActivityLogProps> = ({ data }) => {
  const [isOpen, setIsOpen] = useState(false);
  const action = data.record?.action || 'default';
  const config = actionConfig[action] || actionConfig.default;
  const Icon = config.icon;
  const dateObj = new Date(data.date);
  const time = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const fullDate = dateObj.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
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
    record.new_values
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
              {/* Full date and time */}
              <DetailItem icon={Clock} label="Date & Time" value={`${fullDate} at ${time}`} />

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

              {/* Supplier */}
              {record?.supplier && (
                <DetailItem icon={User} label="Supplier" value={record.supplier} />
              )}
            </div>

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

            {/* View Full Details Button */}
            <div className="mt-4 pt-3 border-t border-gray-100 flex justify-end">
              <ActivityDetailsDialog
                data={data}
                config={config}
                title={title}
                fullDate={fullDate}
                time={time}
              />
            </div>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
};

export default ActivityLog;