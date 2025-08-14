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

const Logs: React.FC<ActivityLogProps> = ({ data }) => {
  const Icon = iconMap[data.type] || iconMap.default;
  const time = new Date(data.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className='grid border-b border-gray-200 text-xs grid-cols-10 p-3 rounded-lg border'>
        <div className='col-span-2 row-start-2 col-start-2 text-muted-foreground mt-2'>{time}</div>
        <div className='col-span-1'>
            <Icon size={16}  />
        </div>
        <div className='col-span-7'>
            <p>{data.description}</p>
        </div>
    </div>
  );
};

export default Logs