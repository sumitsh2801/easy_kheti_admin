import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';
import { Package, Search, Clock, CheckCircle, Truck, XCircle, FileText, Filter } from 'lucide-react';
import Loader from '../components/Loader';
import OrderProfileModal from '../components/OrderProfileModal';

const statusIcons = {
  PENDING: <Clock className="text-yellow-500" size={16} />,
  PAID: <CheckCircle className="text-blue-500" size={16} />,
  PROCESSING: <Clock className="text-orange-500" size={16} />,
  SHIPPED: <Truck className="text-purple-500" size={16} />,
  DELIVERED: <CheckCircle className="text-green-500" size={16} />,
  CANCELLED: <XCircle className="text-red-500" size={16} />
};

export default function Orders() {
  const queryClient = useQueryClient();
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState<number>(1);

  const { data: ordersData, isLoading } = useQuery({
    queryKey: ['adminOrders', searchQuery, statusFilter, page],
    queryFn: async () => {
      let url = `/admin/orders/?page=${page}`;
      if (searchQuery) url += `&search=${searchQuery}`;
      if (statusFilter) url += `&status=${statusFilter}`;
      const res = await api.get(url);
      return res.data;
    }
  });

  const orders = ordersData?.results || [];
  const totalCount = ordersData?.count || 0;
  const totalPages = Math.ceil(totalCount / 20);

  const updateStatus = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string, status: string }) => {
      const res = await api.patch(`/admin/orders/${orderId}/status/`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
    }
  });

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#1D3D33]">Orders</h1>
          <p className="text-sm text-gray-500 mt-1">Manage customer orders and fulfillment</p>
        </div>
        
        <div className="flex space-x-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Search by ID or phone..." 
              className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm w-64 focus:ring-[#1D3D33] focus:border-[#1D3D33] outline-none"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-2.5 text-gray-400" size={16} />
            <select 
              className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-[#1D3D33] focus:border-[#1D3D33] outline-none appearance-none"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="PAID">Paid</option>
              <option value="PROCESSING">Processing</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-[#E5E7EB] overflow-hidden">
        {orders?.length === 0 ? (
          <div className="text-center py-12">
            <Package size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No orders found</h3>
            <p className="text-gray-500">Customers haven't placed any orders yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[#6B7280]">
                <tr>
                  <th className="px-6 py-4 font-medium">Order ID</th>
                  <th className="px-6 py-4 font-medium">Customer</th>
                  <th className="px-6 py-4 font-medium">Amount</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {orders?.map((order: any) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900 truncate max-w-[120px]">
                      {order.id.split('-')[0]}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      User ID: {order.user}
                    </td>
                    <td className="px-6 py-4 font-medium text-[#1D3D33]">
                      ₹{order.total_amount}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        {statusIcons[order.status as keyof typeof statusIcons]}
                        <span className="text-gray-700">{order.status}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                        className="text-[#D97925] font-medium hover:underline flex items-center justify-end w-full"
                      >
                        <FileText size={16} className="mr-1" />
                        {expandedOrder === order.id ? 'Close' : 'View'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-[#E5E7EB] flex items-center justify-between bg-white">
                <span className="text-sm text-gray-700">
                  Showing <span className="font-semibold">{((page - 1) * 20) + 1}</span> to <span className="font-semibold">{Math.min(page * 20, totalCount)}</span> of <span className="font-semibold">{totalCount}</span> entries
                </span>
                <div className="inline-flex mt-2 xs:mt-0 space-x-2">
                  <button 
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="flex items-center justify-center px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    Prev
                  </button>
                  <button 
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="flex items-center justify-center px-3 py-2 text-sm font-medium text-white bg-[#1D3D33] rounded hover:bg-[#152e26] disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <OrderProfileModal 
        orderId={expandedOrder} 
        onClose={() => setExpandedOrder(null)} 
      />
    </div>
  );
}
