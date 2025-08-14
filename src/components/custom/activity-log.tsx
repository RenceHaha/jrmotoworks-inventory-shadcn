import React from 'react';
import {
  PackagePlusIcon,
  PlusCircle,
  MinusCircle,
  Trash2,
  Edit,
  PackageMinus,
  Package,
} from 'lucide-react';

interface ActivityLogProps {
  data: {
    id: number;
    description: string;
    type: string;
    date: string;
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

const ActivityLog: React.FC<ActivityLogProps> = ({ data }) => {
  const Icon = iconMap[data.type] || iconMap.default;
  const time = new Date(data.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="flex items-center gap-4 border-b border-gray-200 py-4">
      <div className="text-xs text-gray-500 w-20">{time}</div>
      <div className="bg-gray-100 rounded-full p-2">
        <Icon size={18} className="text-gray-600" />
      </div>
      <div className="flex-grow">
        <p className="text-xs">{data.description}</p>
      </div>
    </div>
  );
};

export default ActivityLog