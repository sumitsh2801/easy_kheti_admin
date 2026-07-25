import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';
import { X, Package, Clock, CheckCircle, Truck, XCircle, User as UserIcon, MapPin, Briefcase } from 'lucide-react';

const statusIcons = {
  PENDING: <Clock className="text-yellow-500" size={20} />,
  PAID: <CheckCircle className="text-blue-500" size={20} />,
  PROCESSING: <Clock className="text-orange-500" size={20} />,
  SHIPPED: <Truck className="text-purple-500" size={20} />,
  DELIVERED: <CheckCircle className="text-green-500" size={20} />,
  CANCELLED: <XCircle className="text-red-500" size={20} />
};

interface OrderProfileModalProps {
  orderId: string | null;
  onClose: () => void;
}

export default function OrderProfileModal({ orderId, onClose }: OrderProfileModalProps) {
  const queryClient = useQueryClient();

  const { data: orderDetails, isLoading } = useQuery({
    queryKey: ['adminOrderDetails', orderId],
    queryFn: async () => {
      if (!orderId) return null;
      const res = await api.get(`/admin/orders/${orderId}/`);
      return res.data;
    },
    enabled: !!orderId
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string, status: string }) => {
      const res = await api.patch(`/admin/orders/${id}/status/`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
      queryClient.invalidateQueries({ queryKey: ['adminOrderDetails'] });
    }
  });

  if (!orderId) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-xl my-8">
        <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
          <div>
            <h2 className="text-xl font-serif font-bold text-[#1D3D33]">Order Details</h2>
            <p className="text-sm text-gray-500 mt-1">ID: {orderId}</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {isLoading ? (
            <div className="text-center text-gray-500 py-10">Loading order details...</div>
          ) : orderDetails ? (
            <div className="space-y-8">
              
              {/* Header Info */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50 p-6 rounded-xl border border-gray-100">
                <div className="flex items-center space-x-3">
                  <div className="bg-white p-3 rounded-full shadow-sm border border-gray-200">
                    {statusIcons[orderDetails.status as keyof typeof statusIcons] || <Package size={20} className="text-gray-500" />}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 capitalize">{orderDetails.status}</h3>
                    <p className="text-sm text-gray-500">Placed on {new Date(orderDetails.created_at).toLocaleString()}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-medium text-gray-700">Update Status:</span>
                  <select 
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-[#1D3D33] focus:border-[#1D3D33] bg-white outline-none font-medium shadow-sm"
                    value={orderDetails.status}
                    onChange={(e) => updateStatus.mutate({ id: orderDetails.id, status: e.target.value })}
                    disabled={updateStatus.isPending}
                  >
                    <option value="PENDING">Pending</option>
                    <option value="PAID">Paid</option>
                    <option value="PROCESSING">Processing</option>
                    <option value="SHIPPED">Shipped</option>
                    <option value="DELIVERED">Delivered</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Customer Details */}
                <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                  <h4 className="font-semibold text-gray-900 mb-4 flex items-center border-b pb-2">
                    <UserIcon size={18} className="mr-2 text-blue-500" /> Customer Details
                  </h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-500">Name</span>
                      <span className="text-gray-900 font-medium">{orderDetails.user_name}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-500">Phone</span>
                      <span className="text-gray-900 font-medium">{orderDetails.user_phone}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-500">Email</span>
                      <span className="text-gray-900 font-medium">{orderDetails.user_email || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                {/* Assigned Partner (if any) */}
                {orderDetails.install_needed && (
                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center border-b pb-2">
                      <Briefcase size={18} className="mr-2 text-[#D97925]" /> Installation Partner
                    </h4>
                    {orderDetails.assigned_partner ? (
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between py-1 border-b border-gray-50">
                          <span className="text-gray-500">Business Name</span>
                          <span className="text-gray-900 font-medium">{orderDetails.assigned_partner.business_name}</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-gray-50">
                          <span className="text-gray-500">Phone</span>
                          <span className="text-gray-900 font-medium">{orderDetails.assigned_partner.phone}</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-gray-50">
                          <span className="text-gray-500">Installation Status</span>
                          <span className="text-gray-900 font-medium">{orderDetails.installation_status?.status || 'Unknown'}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-sm text-yellow-600 font-medium bg-yellow-50 px-3 py-2 rounded-lg inline-block">
                          Installation needed, but no partner assigned yet.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Order Items */}
                <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                  <h4 className="font-semibold text-gray-900 mb-4 flex items-center border-b pb-2">
                    <Package size={18} className="mr-2 text-[#10B981]" /> Order Items
                  </h4>
                  <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                    {orderDetails.items?.map((item: any) => (
                      <div key={item.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-white rounded flex items-center justify-center border border-gray-200 shadow-sm shrink-0">
                            <Package size={20} className="text-gray-500" />
                          </div>
                          <div>
                            <p className="font-medium text-sm text-gray-900 line-clamp-1">
                              {item.product_detail?.name || item.service_detail?.name || 'Unknown Item'}
                            </p>
                            <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                          </div>
                        </div>
                        <span className="font-bold text-sm text-gray-900 shrink-0">₹{item.price}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Summary / Totals */}
                <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                  <h4 className="font-semibold text-gray-900 mb-4 flex items-center border-b pb-2">
                    <CheckCircle size={18} className="mr-2 text-[#10B981]" /> Financial Summary
                  </h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between py-1">
                      <span className="text-gray-500">Subtotal</span>
                      <span className="text-gray-900 font-medium">₹{orderDetails.subtotal}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-gray-500">Tax</span>
                      <span className="text-gray-900 font-medium">₹{orderDetails.tax}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-gray-500">Shipping</span>
                      <span className="text-gray-900 font-medium">₹{orderDetails.shipping_fee}</span>
                    </div>
                    <div className="flex justify-between pt-3 border-t border-gray-200 mt-2">
                      <span className="text-gray-900 font-bold text-base">Total Amount</span>
                      <span className="text-[#1D3D33] font-bold text-lg">₹{orderDetails.total_amount}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Shipping Address */}
              {(() => {
                const shippingAddr = orderDetails.delivery_address || orderDetails.address_detail || (typeof orderDetails.address === 'object' ? orderDetails.address : null);
                return shippingAddr ? (
                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center border-b pb-2">
                      <MapPin size={18} className="mr-2 text-gray-500" /> Shipping Address
                    </h4>
                    <div className="text-sm text-gray-600 bg-gray-50 p-4 rounded-lg border border-gray-100 space-y-1">
                      {shippingAddr.name && <p className="font-bold text-gray-900">{shippingAddr.name}</p>}
                      {shippingAddr.title && <p className="font-semibold text-gray-800">{shippingAddr.title}</p>}
                      {shippingAddr.phone_number && <p className="text-gray-700">Phone: {shippingAddr.phone_number}</p>}
                      <p className="text-gray-800">{shippingAddr.street_address}</p>
                      <p>{shippingAddr.city}, {shippingAddr.state} {shippingAddr.postal_code || ''}</p>
                      <p>{shippingAddr.country || 'India'}</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center border-b pb-2">
                      <MapPin size={18} className="mr-2 text-gray-500" /> Shipping Address
                    </h4>
                    <p className="text-sm text-gray-500 italic bg-gray-50 p-4 rounded-lg">No address details available for this order.</p>
                  </div>
                );
              })()}


            </div>
          ) : null}
        </div>
        
        <div className="p-6 border-t border-gray-100 flex justify-end shrink-0">
          <button onClick={onClose} className="px-6 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
