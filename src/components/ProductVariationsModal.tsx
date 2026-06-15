import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';
import { X, Plus, Trash2 } from 'lucide-react';

interface Props {
  productId: number;
  productName: string;
  onClose: () => void;
}

export default function ProductVariationsModal({ productId, productName, onClose }: Props) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'attributes' | 'variations'>('variations');

  // New Attribute State
  const [newAttrName, setNewAttrName] = useState('');
  
  // New Attribute Value State
  const [newAttrValue, setNewAttrValue] = useState('');
  const [selectedAttrForValue, setSelectedAttrForValue] = useState<number | null>(null);

  // New Variation State
  const [newVarPrice, setNewVarPrice] = useState(0);
  const [newVarStock, setNewVarStock] = useState(0);
  const [selectedValues, setSelectedValues] = useState<Record<number, number>>({}); // attrId -> attrValueId

  const { data: attributes } = useQuery({
    queryKey: ['product-attributes', productId],
    queryFn: async () => {
      const res = await api.get(`/admin/marketplace/product-attributes/?product=${productId}`);
      return res.data;
    }
  });

  const { data: variations } = useQuery({
    queryKey: ['product-variations', productId],
    queryFn: async () => {
      const res = await api.get(`/admin/marketplace/product-variations/?product=${productId}`);
      return res.data;
    }
  });

  // Mutations
  const createAttrMutation = useMutation({
    mutationFn: (name: string) => api.post('/admin/marketplace/product-attributes/', { product: productId, name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-attributes'] });
      setNewAttrName('');
    }
  });

  const deleteAttrMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/admin/marketplace/product-attributes/${id}/`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['product-attributes'] })
  });

  const createValueMutation = useMutation({
    mutationFn: ({ attribute, value }: { attribute: number, value: string }) => 
      api.post('/admin/marketplace/product-attribute-values/', { attribute, value }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-attributes'] });
      setNewAttrValue('');
    }
  });

  const deleteValueMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/admin/marketplace/product-attribute-values/${id}/`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['product-attributes'] })
  });

  const createVariationMutation = useMutation({
    mutationFn: (data: any) => api.post('/admin/marketplace/product-variations/', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-variations'] });
      setNewVarPrice(0);
      setNewVarStock(0);
      setSelectedValues({});
    }
  });

  const deleteVariationMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/admin/marketplace/product-variations/${id}/`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['product-variations'] })
  });

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 border-b border-[#E5E7EB] flex justify-between items-center bg-[#F6F3E6]">
          <div>
            <h2 className="text-2xl font-bold text-[#1D3D33] font-serif">Manage Variations</h2>
            <p className="text-sm text-gray-500 font-medium">Product: {productName}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors">
            <X size={24} className="text-[#1D3D33]" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#E5E7EB]">
          <button 
            className={`flex-1 py-3 font-bold text-sm transition-colors ${activeTab === 'variations' ? 'border-b-2 border-[#D97925] text-[#D97925]' : 'text-gray-500 hover:text-[#1D3D33]'}`}
            onClick={() => setActiveTab('variations')}
          >
            1. Variations Mapping
          </button>
          <button 
            className={`flex-1 py-3 font-bold text-sm transition-colors ${activeTab === 'attributes' ? 'border-b-2 border-[#D97925] text-[#D97925]' : 'text-gray-500 hover:text-[#1D3D33]'}`}
            onClick={() => setActiveTab('attributes')}
          >
            2. Setup Attributes & Values
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
          
          {activeTab === 'attributes' && (
            <div className="space-y-8">
              {/* Add new attribute */}
              <div className="bg-white p-4 rounded-xl shadow-sm border border-[#E5E7EB]">
                <h3 className="font-bold text-[#1D3D33] mb-3">Create New Attribute</h3>
                <div className="flex space-x-3">
                  <input 
                    type="text" 
                    placeholder="e.g. Size, Color, Diameter"
                    className="flex-1 bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-lg px-4 py-2 outline-none"
                    value={newAttrName}
                    onChange={(e) => setNewAttrName(e.target.value)}
                  />
                  <button 
                    onClick={() => newAttrName && createAttrMutation.mutate(newAttrName)}
                    disabled={!newAttrName}
                    className="bg-[#1D3D33] text-white px-4 py-2 rounded-lg font-bold flex items-center space-x-2 disabled:opacity-50"
                  >
                    <Plus size={18} /> <span>Add</span>
                  </button>
                </div>
              </div>

              {/* List existing attributes & values */}
              <div className="space-y-4">
                {attributes?.map((attr: any) => (
                  <div key={attr.id} className="bg-white p-4 rounded-xl shadow-sm border border-[#E5E7EB]">
                    <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-100">
                      <h4 className="font-bold text-lg text-[#1D3D33]">{attr.name}</h4>
                      <button onClick={() => { if(confirm('Delete attribute?')) deleteAttrMutation.mutate(attr.id); }} className="text-red-500 hover:bg-red-50 p-1.5 rounded">
                        <Trash2 size={16} />
                      </button>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                      {attr.values?.map((val: any) => (
                        <span key={val.id} className="bg-[#F6F3E6] text-[#1D3D33] px-3 py-1 rounded-full text-sm font-medium flex items-center group border border-[#1D3D33]/20">
                          {val.value}
                          <button onClick={() => deleteValueMutation.mutate(val.id)} className="ml-2 text-gray-400 group-hover:text-red-500">
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                      {attr.values?.length === 0 && <span className="text-gray-400 text-sm italic">No values added yet</span>}
                    </div>

                    <div className="flex space-x-2">
                      <input 
                        type="text" 
                        placeholder={`New ${attr.name} value (e.g. "12 inch")`}
                        className="flex-1 bg-gray-50 border border-gray-200 focus:border-[#1D3D33] rounded-lg px-3 py-1.5 text-sm outline-none"
                        value={selectedAttrForValue === attr.id ? newAttrValue : ''}
                        onChange={(e) => {
                          setSelectedAttrForValue(attr.id);
                          setNewAttrValue(e.target.value);
                        }}
                      />
                      <button 
                        onClick={() => {
                          if(newAttrValue) createValueMutation.mutate({ attribute: attr.id, value: newAttrValue });
                        }}
                        className="bg-gray-200 text-[#1D3D33] px-3 py-1.5 rounded-lg text-sm font-bold hover:bg-gray-300"
                      >
                        Add Value
                      </button>
                    </div>
                  </div>
                ))}
                {attributes?.length === 0 && <p className="text-center text-gray-500 my-8">No attributes created yet.</p>}
              </div>
            </div>
          )}

          {activeTab === 'variations' && (
            <div className="space-y-6">
              
              {/* Create Variation form */}
              {attributes?.length > 0 ? (
                <div className="bg-white p-5 rounded-xl shadow-sm border border-[#E5E7EB]">
                  <h3 className="font-bold text-[#1D3D33] mb-4">Map a New Variation</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-end">
                    {attributes.map((attr: any) => (
                      <div key={attr.id}>
                        <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">{attr.name}</label>
                        <select
                          className="w-full bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-lg px-3 py-2 outline-none text-sm"
                          value={selectedValues[attr.id] || ''}
                          onChange={(e) => setSelectedValues({ ...selectedValues, [attr.id]: Number(e.target.value) })}
                        >
                          <option value="">Select...</option>
                          {attr.values?.map((val: any) => (
                            <option key={val.id} value={val.id}>{val.value}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Price (₹)</label>
                      <input 
                        type="number" 
                        className="w-full bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-lg px-3 py-2 outline-none text-sm"
                        value={newVarPrice || ''}
                        onChange={(e) => setNewVarPrice(Number(e.target.value))}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Stock</label>
                      <input 
                        type="number" 
                        className="w-full bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-lg px-3 py-2 outline-none text-sm"
                        value={newVarStock || ''}
                        onChange={(e) => setNewVarStock(Number(e.target.value))}
                        placeholder="0"
                      />
                    </div>
                    <div className="col-span-2 md:col-span-4 flex justify-end mt-2">
                      <button 
                        onClick={() => {
                          const attrValues = Object.values(selectedValues).filter(Boolean);
                          if(attrValues.length === 0) return alert('Select at least one attribute value');
                          createVariationMutation.mutate({
                            product: productId,
                            price: newVarPrice,
                            stock: newVarStock,
                            attribute_values: attrValues
                          });
                        }}
                        className="bg-[#D97925] text-white px-6 py-2 rounded-xl font-bold hover:bg-[#b8651f] shadow transition-colors"
                      >
                        Create Mapping
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-xl text-sm">
                  <strong>Wait!</strong> You need to create Attributes and Values in the other tab before you can map a variation.
                </div>
              )}

              {/* List of Variations */}
              <div>
                <h3 className="font-bold text-[#1D3D33] mb-3">Active Variations</h3>
                <div className="bg-white rounded-xl shadow-sm border border-[#E5E7EB] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[500px]">
                      <thead className="bg-[#F6F3E6] text-[#1D3D33] font-bold">
                      <tr>
                        <th className="px-4 py-3">Attributes Mapping</th>
                        <th className="px-4 py-3">Price</th>
                        <th className="px-4 py-3">Stock</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {variations?.map((v: any) => (
                        <tr key={v.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1">
                              {v.attribute_values_details?.map((detail: any) => (
                                <span key={detail.id} className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs border border-gray-200">
                                  {detail.attribute_name}: <strong>{detail.value}</strong>
                                </span>
                              ))}
                              {(!v.attribute_values_details || v.attribute_values_details.length === 0) && <span className="text-gray-400 italic">No attributes mapped</span>}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-bold text-[#1D3D33]">₹{v.price}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${v.stock > 0 ? 'bg-[#D1FAE5] text-[#10B981]' : 'bg-[#FEE2E2] text-[#EF4444]'}`}>
                              {v.stock}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button onClick={() => { if(confirm('Delete variation?')) deleteVariationMutation.mutate(v.id); }} className="text-red-500 hover:bg-red-50 p-1.5 rounded">
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {variations?.length === 0 && (
                        <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">No variations mapped yet.</td></tr>
                      )}
                    </tbody>
                  </table>
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}
