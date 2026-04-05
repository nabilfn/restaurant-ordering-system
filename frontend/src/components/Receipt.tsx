import { useEffect, useRef, useState } from 'react';
import api from '../services/api';

interface OrderItem {
  id: number;
  item_name: string;
  quantity: number;
  price: number;
  category: string;
}

interface Order {
  id: number;
  status: string;
  total_price: number;
  created_at: string;
  predicted_ready_time: number | null;
  customer_name: string;
}

interface Props {
  orderId: number;
  onClose: () => void;
  editable?: boolean;
}

const Receipt = ({ orderId, onClose, editable = false }: Props) => {
  const [order, setOrder] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [orderNumber, setOrderNumber] = useState('');
  const [editingNumber, setEditingNumber] = useState(false);
  const receiptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.get(`/orders/${orderId}/items`).then(res => {
      setOrder(res.data.order);
      setItems(res.data.items);
      setOrderNumber(`ORD-${res.data.order.id.toString().padStart(4, '0')}`);
      setLoading(false);
    });
  }, [orderId]);

  const handlePrint = () => {
    const printContent = receiptRef.current?.innerHTML;
    const printWindow = window.open('', '_blank');
    if (!printWindow || !printContent) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Receipt ${orderNumber}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Courier New', monospace; background: #fff; color: #000; padding: 20px; max-width: 320px; margin: 0 auto; }
            .receipt { padding: 16px; }
            .header { text-align: center; border-bottom: 2px dashed #000; padding-bottom: 12px; margin-bottom: 12px; }
            .title { font-size: 20px; font-weight: bold; letter-spacing: 2px; }
            .subtitle { font-size: 11px; color: #555; margin-top: 2px; }
            .order-number { font-size: 13px; font-weight: bold; margin-top: 6px; }
            .meta { font-size: 11px; color: #555; margin-bottom: 12px; }
            .meta p { margin-bottom: 2px; }
            .items { border-bottom: 2px dashed #000; padding-bottom: 12px; margin-bottom: 12px; }
            .item { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; }
            .item-name { flex: 1; }
            .item-qty { width: 30px; text-align: center; color: #555; }
            .item-price { width: 70px; text-align: right; }
            .total { display: flex; justify-content: space-between; font-size: 14px; font-weight: bold; margin-bottom: 4px; }
            .ai-estimate { font-size: 11px; color: #555; text-align: right; }
            .footer { text-align: center; font-size: 10px; color: #999; margin-top: 16px; border-top: 1px dashed #ccc; padding-top: 12px; }
            .status { display: inline-block; border: 1px solid #000; padding: 2px 8px; font-size: 11px; font-weight: bold; letter-spacing: 1px; margin-top: 6px; }
          </style>
        </head>
        <body>${printContent}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  const handleDownloadPDF = () => {
    handlePrint();
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
        <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
          <p className="text-gray-400 text-sm animate-pulse">Loading receipt...</p>
        </div>
      </div>
    );
  }

  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-gray-900 rounded-2xl border border-gray-800 shadow-2xl w-full max-w-md">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <h2 className="font-bold">Order Receipt</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-xs font-medium px-3 py-2 rounded-xl border border-gray-700 transition"
            >
              Print
            </button>
            <button
              onClick={handleDownloadPDF}
              className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-medium px-3 py-2 rounded-xl transition"
            >
              Save PDF
            </button>
            <button onClick={onClose} className="text-gray-600 hover:text-white transition ml-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Receipt Preview */}
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          <div ref={receiptRef} className="receipt bg-white text-black rounded-xl p-6 font-mono text-sm">
            {/* Header */}
            <div className="header text-center border-b-2 border-dashed border-gray-400 pb-4 mb-4">
              <p className="title text-xl font-bold tracking-widest">ORDEREASE</p>
              <p className="subtitle text-xs text-gray-500 mt-1">Restaurant Management System</p>

              {/* Editable order number */}
              <div className="order-number mt-3">
                {editable && editingNumber ? (
                  <input
                    type="text"
                    value={orderNumber}
                    onChange={e => setOrderNumber(e.target.value)}
                    onBlur={() => setEditingNumber(false)}
                    autoFocus
                    className="border-b-2 border-black text-center font-bold text-sm bg-transparent outline-none w-32"
                  />
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <p className="font-bold text-sm">{orderNumber}</p>
                    {editable && (
                      <button
                        onClick={() => setEditingNumber(true)}
                        className="text-gray-400 hover:text-black transition"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Meta */}
            <div className="meta text-xs text-gray-600 mb-4 space-y-1">
              <div className="flex justify-between">
                <span>Date</span>
                <span>{new Date(order.created_at).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Time</span>
                <span>{new Date(order.created_at).toLocaleTimeString()}</span>
              </div>
              {order.customer_name && (
                <div className="flex justify-between">
                  <span>Customer</span>
                  <span>{order.customer_name}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Status</span>
                <span className="font-bold uppercase">{order.status}</span>
              </div>
            </div>

            {/* Items */}
            <div className="items border-t-2 border-b-2 border-dashed border-gray-400 py-4 mb-4">
              <div className="flex justify-between text-xs text-gray-500 mb-2 font-bold uppercase tracking-widest">
                <span>Item</span>
                <div className="flex gap-4">
                  <span>Qty</span>
                  <span className="w-16 text-right">Price</span>
                </div>
              </div>
              {items.map(item => (
                <div key={item.id} className="flex justify-between text-xs mb-2">
                  <span className="flex-1">{item.item_name}</span>
                  <div className="flex gap-4">
                    <span className="w-6 text-center text-gray-500">x{item.quantity}</span>
                    <span className="w-16 text-right">RM {Number(item.price).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="space-y-1 mb-4">
              <div className="flex justify-between text-sm font-bold">
                <span>TOTAL</span>
                <span>RM {Number(order.total_price).toFixed(2)}</span>
              </div>
              {order.predicted_ready_time && (
                <div className="flex justify-between text-xs text-gray-500">
                  <span>AI Estimated Time</span>
                  <span>~{order.predicted_ready_time} min</span>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="footer text-center text-xs text-gray-400 border-t border-dashed border-gray-300 pt-4 mt-4">
              <p>Thank you for your order!</p>
              <p className="mt-1">Powered by OrderEase</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Receipt;