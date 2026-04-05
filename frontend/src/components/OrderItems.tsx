import { useEffect, useState } from 'react';
import api from '../services/api';

interface OrderItem {
  id: number;
  item_name: string;
  quantity: number;
  price: number;
  category: string;
}

interface Props {
  orderId: number;
}

const OrderItems = ({ orderId }: Props) => {
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${orderId}/items`).then(res => {
      setItems(res.data.items);
      setLoading(false);
    });
  }, [orderId]);

  if (loading) {
    return (
      <div className="space-y-1.5 mb-4">
        {[1, 2].map(i => (
          <div key={i} className="h-4 bg-gray-800 rounded animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="mb-4 space-y-1.5">
      {items.map(item => (
        <div key={item.id} className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 font-bold flex-shrink-0">
              {item.quantity}
            </span>
            <span className="text-gray-300">{item.item_name}</span>
          </div>
          <span className="text-gray-500">RM {Number(item.price).toFixed(2)}</span>
        </div>
      ))}
    </div>
  );
};

export default OrderItems;