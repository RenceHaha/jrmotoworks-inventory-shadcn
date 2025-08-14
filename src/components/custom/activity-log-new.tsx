'use client'
import React from 'react';
import { useState } from 'react';
import {
  PackagePlusIcon,
  PlusCircle,
  MinusCircle,
  Trash2,
  Edit,
  PackageMinus,
  Package,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

interface VariantDetails {
  variant_id: number;
  supplier_id: number;
  supplier_name: string;
  selling_price: number;
  unit_price: number;
  stock_log_id: number | null;
}

interface ActivityRecord {
  action: string;
  product_id: number;
  product_name: string;
  qty_per_box?: number;
  category?: string;
  model?: string;
  brand?: string;
  description?: string;
  other_terms?: string;
  variant_details?: VariantDetails;
  details?: string;
  timestamp: string;
}

interface ActivityLogProps {
  data: {
    id: number;
    description: string;
    type: string;
    date: string;
    record: ActivityRecord;
  };
}

const iconMap: { [key: string]: React.ElementType } = {
  add_product: PackagePlusIcon,
  add_variant: PlusCircle,
  remove_stock: MinusCircle,
  remove_product: Trash2,
  remove_variant: PackageMinus,
  edit_product: Edit,
  edit_variant: Edit,
  add_stock: PlusCircle,
  default: Package,
};

const NewActivityLog: React.FC<ActivityLogProps> = ({ data }) => {
  const [isOpen, setIsOpen] = useState(false);
  const Icon = iconMap[data.type] || iconMap.default;
  const time = new Date(data.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const formatKey = (key: string) => {
    return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const renderValue = (key: string, value: unknown) => {
    if (key.includes('price') && typeof value === 'number') {
      return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value);
    }
    if (value === null || value === undefined) {
      return 'N/A';
    }
    return String(value);
  }

  return (
    <div className="flex border-b">
      <div className="flex flex-col items-center mr-4">
        <div>
          <div className="flex items-center justify-center w-8.5 h-8.5 bg-primary rounded-md">
            <Icon className="w-5 h-5 text-white" />
          </div>
        </div>
      </div>
      <div className="pb-8 w-full">
        <p className="mb-2 text-sm font-semibold text-gray-900">{data.record.action || 'Activity'}</p>
        <p className="text-xs text-gray-500">{time}</p>
        <Collapsible open={isOpen} onOpenChange={setIsOpen} className="mt-2">
          <CollapsibleTrigger asChild>
            <Badge className='flex items-center gap-2 text-xs' variant="outline">
                <span>{isOpen ? 'Hide Details' : 'Show Details'}</span>
                {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </Badge>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2 space-y-2 text-xs text-gray-700">
            <div className="p-4 bg-gray-50 rounded-lg">
              {Object.entries(data.record).map(([key, value]) => {
                if (key === 'variant_details' && typeof value === 'object' && value !== null) {
                  return (
                    <div key={key} className="mt-2 pt-2 border-t">
                      <p className="font-semibold">{formatKey(key)}:</p>
                      <div className="pl-4">
                        {Object.entries(value).map(([vKey, vValue]) => (
                          <p key={vKey}><span className="font-medium">{formatKey(vKey)}:</span> {renderValue(vKey, vValue as string | number)}</p>
                        ))}
                      </div>
                    </div>
                  )
                }
                if (typeof value !== 'object') {
                  return <p key={key}><span className="font-medium">{formatKey(key)}:</span> {renderValue(key, value)}</p>;
                }
                return null;
              })}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    </div>
  );
};

export default NewActivityLog;
