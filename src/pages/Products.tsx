import { useState } from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import api from '../api';
import { Plus, Edit2, Trash2, LayoutGrid, List as ListIcon, Search, Image as ImageIcon, Settings2 } from 'lucide-react';
import ImageUpload from '../components/ImageUpload';
import ProductVariationsModal from '../components/ProductVariationsModal';
import Loader from '../components/Loader';
import MobileRowDropdown from '../components/MobileRowDropdown';

export default function Products() {
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [managingVariationsFor, setManagingVariationsFor] = useState<{id: number, name: string} | null>(null);
  const [formData, setFormData] = useState<{
    name: string; name_hi: string; category: string; price: number; stock: number; description: string; description_hi: string; brand: string; crop: string; crop_hi: string; is_deal: boolean; is_bestseller: boolean; image: File | null
  }>({
    name: '', name_hi: '', category: '', price: 0, stock: 0, description: '', description_hi: '', brand: '', crop: '', crop_hi: '', is_deal: false, is_bestseller: false, image: null
  });
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const { data: products, isLoading } = useQuery({
    queryKey: ['products', searchQuery, selectedCategory],
    queryFn: async () => {
      const catFilter = selectedCategory ? `&category=${selectedCategory}` : '';
      const res = await api.get(`/admin/marketplace/products/?search=${searchQuery}${catFilter}`);
      return res.data;
    },
    placeholderData: keepPreviousData
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/admin/marketplace/categories/');
      return res.data;
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      return api.post('/admin/marketplace/products/', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number, data: FormData }) => {
      return api.patch(`/admin/marketplace/products/${id}/`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/admin/marketplace/products/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    }
  });

  const resetForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setFormData({ name: '', name_hi: '', category: '', price: 0, stock: 0, description: '', description_hi: '', brand: '', crop: '', crop_hi: '', is_deal: false, is_bestseller: false, image: null });
    setPreviewImage(null);
  };

  const handleEdit = (product: any) => {
    setEditingId(product.id);
    setFormData({ 
      name: product.name_en || product.name || '', 
      name_hi: product.name_hi || '', 
      category: product.category, 
      price: product.price,
      stock: product.stock,
      description: product.description_en || product.description || '',
      description_hi: product.description_hi || '',
      brand: product.brand || '',
      crop: product.crop_en || product.crop || '',
      crop_hi: product.crop_hi || '',
      is_deal: product.is_deal,
      is_bestseller: product.is_bestseller,
      image: null 
    });
    setPreviewImage(product.primary_image);
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('name', formData.name);
    fd.append('name_hi', formData.name_hi);
    fd.append('category', formData.category);
    fd.append('price', formData.price.toString());
    fd.append('stock', formData.stock.toString());
    fd.append('description', formData.description);
    fd.append('description_hi', formData.description_hi);
    fd.append('brand', formData.brand);
    fd.append('crop', formData.crop);
    fd.append('crop_hi', formData.crop_hi);
    fd.append('is_deal', formData.is_deal.toString());
    fd.append('is_bestseller', formData.is_bestseller.toString());
    if (formData.image) {
      fd.append('image', formData.image);
    }

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: fd });
    } else {
      createMutation.mutate(fd);
    }
  };

  if (isLoading && !products) return <Loader />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-serif font-bold text-[#1D3D33]">Products Management</h2>
        <button
          onClick={() => isFormOpen ? resetForm() : setIsFormOpen(true)}
          className="flex items-center space-x-2 bg-[#1D3D33] text-white px-4 py-2 rounded-xl font-medium shadow-md hover:bg-[#152e26]"
        >
          <Plus size={18} />
          <span>{isFormOpen ? 'Close Form' : 'Add Product'}</span>
        </button>
      </div>

      <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search products by name, crop, brand..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-[#E5E7EB] rounded-xl pl-10 pr-4 py-2 outline-none focus:border-[#1D3D33]"
          />
        </div>
        
        <div className="flex space-x-4">
          <select 
            value={selectedCategory} 
            onChange={e => setSelectedCategory(e.target.value)}
            className="bg-white border border-[#E5E7EB] rounded-xl px-4 py-2 outline-none focus:border-[#1D3D33] text-sm text-[#1D3D33] min-w-[150px]"
          >
            <option value="">All Categories</option>
            {categories?.map((cat: any) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>

          <div className="flex bg-white rounded-xl border border-[#E5E7EB] p-1">
          <button 
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-lg ${viewMode === 'grid' ? 'bg-[#F6F3E6] text-[#1D3D33]' : 'text-gray-400'}`}
          >
            <LayoutGrid size={18} />
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-lg ${viewMode === 'list' ? 'bg-[#F6F3E6] text-[#1D3D33]' : 'text-gray-400'}`}
          >
            <ListIcon size={18} />
          </button>
          </div>
        </div>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-[#E5E7EB] flex justify-between items-center bg-[#F6F3E6] rounded-t-2xl">
              <h3 className="font-bold text-xl text-[#1D3D33]">{editingId ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={resetForm} className="text-gray-500 hover:text-gray-800 bg-gray-200 hover:bg-gray-300 rounded-full p-2 transition-colors">
                <span className="font-bold text-lg leading-none w-4 h-4 flex items-center justify-center">&times;</span>
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#1D3D33] mb-1">Name (English)</label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-xl px-4 py-2 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#1D3D33] mb-1">Name (Hindi)</label>
              <input
                type="text"
                value={formData.name_hi}
                onChange={e => setFormData({ ...formData, name_hi: e.target.value })}
                className="w-full bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-xl px-4 py-2 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#1D3D33] mb-1">Category</label>
              <select
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
                className="w-full bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-xl px-4 py-2 outline-none"
                required
              >
                <option value="">Select Category</option>
                {categories?.map((cat: any) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#1D3D33] mb-1">Price (₹)</label>
              <input
                type="number"
                value={formData.price}
                onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                className="w-full bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-xl px-4 py-2 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#1D3D33] mb-1">Stock</label>
              <input
                type="number"
                value={formData.stock}
                onChange={e => setFormData({ ...formData, stock: Number(e.target.value) })}
                className="w-full bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-xl px-4 py-2 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#1D3D33] mb-1">Brand</label>
              <input
                type="text"
                value={formData.brand}
                onChange={e => setFormData({ ...formData, brand: e.target.value })}
                className="w-full bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-xl px-4 py-2 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#1D3D33] mb-1">Crop Target (English)</label>
              <input
                type="text"
                value={formData.crop}
                onChange={e => setFormData({ ...formData, crop: e.target.value })}
                className="w-full bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-xl px-4 py-2 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#1D3D33] mb-1">Crop Target (Hindi)</label>
              <input
                type="text"
                value={formData.crop_hi}
                onChange={e => setFormData({ ...formData, crop_hi: e.target.value })}
                className="w-full bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-xl px-4 py-2 outline-none"
              />
            </div>
            <div className="col-span-2">
              <ImageUpload 
                imageFile={formData.image}
                previewUrl={previewImage}
                onChange={(file) => setFormData({ ...formData, image: file })}
              />
            </div>
            <div className="col-span-1">
              <label className="block text-sm font-semibold text-[#1D3D33] mb-1">Description (English)</label>
              <textarea
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-xl px-4 py-2 outline-none"
                rows={3}
              />
            </div>
            <div className="col-span-1">
              <label className="block text-sm font-semibold text-[#1D3D33] mb-1">Description (Hindi)</label>
              <textarea
                value={formData.description_hi}
                onChange={e => setFormData({ ...formData, description_hi: e.target.value })}
                className="w-full bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-xl px-4 py-2 outline-none"
                rows={3}
              />
            </div>
            <div className="col-span-2 flex items-center space-x-6 pt-2 pb-2">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_deal"
                  checked={formData.is_deal}
                  onChange={e => setFormData({ ...formData, is_deal: e.target.checked })}
                  className="w-5 h-5 text-[#1D3D33] rounded"
                />
                <label htmlFor="is_deal" className="ml-2 text-sm font-bold text-[#1D3D33]">Is Deal</label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_bestseller"
                  checked={formData.is_bestseller}
                  onChange={e => setFormData({ ...formData, is_bestseller: e.target.checked })}
                  className="w-5 h-5 text-[#1D3D33] rounded"
                />
                <label htmlFor="is_bestseller" className="ml-2 text-sm font-bold text-[#1D3D33]">Bestseller</label>
              </div>
            </div>
                <div className="col-span-2 flex justify-end mt-6 pt-4 border-t border-gray-100 space-x-3">
                  <button type="button" onClick={resetForm} className="px-6 py-2 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors">
                    Cancel
                  </button>
                  <button disabled={createMutation.isPending || updateMutation.isPending} type="submit" className="bg-[#D97925] text-white px-6 py-2 rounded-xl font-bold hover:bg-[#b8651f] shadow-md transition-colors disabled:opacity-50">
                    {editingId ? 'Save Changes' : 'Create Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products?.map((p: any) => (
            <div key={p.id} className="bg-white rounded-2xl shadow-[0px_2px_12px_rgba(29,61,51,0.06)] overflow-hidden border border-[#E5E7EB] flex flex-col group relative">
              <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
                {p.is_bestseller && <span className="bg-[#FEF3C7] text-[#D97925] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Bestseller</span>}
                {p.is_deal && <span className="bg-[#FEE2E2] text-[#EF4444] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Deal</span>}
              </div>
              <div className="h-40 bg-gray-100 relative">
                {p.primary_image ? (
                  <img src={p.primary_image} alt={p.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-[#1D3D33] leading-tight flex-1">{p.name}</h3>
                  <span className="font-bold text-[#1D3D33] ml-2">₹{p.price}</span>
                </div>
                <div className="flex justify-between items-center text-xs text-gray-500 mt-auto">
                  <span>{p.brand || 'No Brand'}</span>
                  <span className={`font-medium ${p.stock > 0 ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
                    {p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}
                  </span>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-100 flex justify-end space-x-2">
                  <button onClick={() => handleEdit(p)} className="p-1.5 text-gray-500 hover:text-[#3B82F6] hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => { if(confirm('Delete product?')) deleteMutation.mutate(p.id); }} className="p-1.5 text-gray-500 hover:text-[#EF4444] hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                    <Trash2 size={16} />
                  </button>
                  <button onClick={() => setManagingVariationsFor({ id: p.id, name: p.name })} className="p-1.5 text-gray-500 hover:text-[#D97925] hover:bg-orange-50 rounded-lg transition-colors" title="Manage Variations">
                    <Settings2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-[0px_2px_12px_rgba(29,61,51,0.06)] border border-[#E5E7EB] overflow-hidden">
          <div className="overflow-visible">
            <table className="w-full text-left text-sm min-w-full">
              <thead className="bg-[#F6F3E6] text-[#1D3D33] font-bold">
                <tr>
                  <th className="px-4 md:px-6 py-4 w-16">Image</th>
                  <th className="px-4 md:px-6 py-4">Name</th>
                  <th className="hidden md:table-cell px-6 py-4">Price</th>
                  <th className="hidden md:table-cell px-6 py-4">Stock</th>
                  <th className="px-4 md:px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {products?.map((p: any) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 md:px-6 py-2">
                      {p.primary_image ? (
                        <img src={p.primary_image} className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center"><ImageIcon size={16} className="text-gray-400"/></div>
                      )}
                    </td>
                    <td className="px-4 md:px-6 py-4 font-medium text-[#1D3D33]">
                      <div className="flex flex-col">
                        <span>{p.name}</span>
                        {p.name_hi && <span className="text-xs text-gray-500 font-normal">{p.name_hi}</span>}
                      </div>
                    </td>
                    <td className="hidden md:table-cell px-6 py-4">₹ {p.price}</td>
                    <td className="hidden md:table-cell px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${p.stock > 0 ? 'bg-[#D1FAE5] text-[#10B981]' : 'bg-[#FEE2E2] text-[#EF4444]'}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-4 text-right">
                      <div className="hidden md:flex justify-end space-x-2">
                        <button onClick={() => handleEdit(p)} className="p-2 text-gray-500 hover:text-[#3B82F6] hover:bg-blue-50 rounded-lg transition-colors">
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => { if(confirm('Delete product?')) deleteMutation.mutate(p.id); }}
                          className="p-2 text-gray-500 hover:text-[#EF4444] hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                        <button 
                          onClick={() => setManagingVariationsFor({ id: p.id, name: p.name })}
                          className="p-2 text-gray-500 hover:text-[#D97925] hover:bg-orange-50 rounded-lg transition-colors"
                          title="Manage Variations"
                        >
                          <Settings2 size={16} />
                        </button>
                      </div>

                      <MobileRowDropdown>
                        <div className="px-4 py-2 border-b border-gray-100 mb-2">
                          <div className="flex justify-between mb-1">
                            <span className="text-gray-500">Price:</span>
                            <span className="font-bold text-[#1D3D33]">₹ {p.price}</span>
                          </div>
                          <div className="flex justify-between mb-1">
                            <span className="text-gray-500">Stock:</span>
                            <span className={`font-bold ${p.stock > 0 ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>{p.stock}</span>
                          </div>
                          {p.brand && (
                            <div className="flex justify-between mt-1">
                              <span className="text-gray-500">Brand:</span>
                              <span className="font-medium text-gray-700">{p.brand}</span>
                            </div>
                          )}
                        </div>
                        <button onClick={() => handleEdit(p)} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2">
                          <Edit2 size={16} className="text-[#3B82F6]" />
                          <span>Edit Product</span>
                        </button>
                        <button onClick={() => setManagingVariationsFor({ id: p.id, name: p.name })} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2">
                          <Settings2 size={16} className="text-[#D97925]" />
                          <span>Variations</span>
                        </button>
                        <button onClick={() => { if(confirm('Delete product?')) deleteMutation.mutate(p.id); }} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2">
                          <Trash2 size={16} />
                          <span>Delete</span>
                        </button>
                      </MobileRowDropdown>
                    </td>
                  </tr>
                ))}
                {products?.length === 0 && (
                  <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">No products found. Add one above.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {managingVariationsFor && (
        <ProductVariationsModal 
          productId={managingVariationsFor.id} 
          productName={managingVariationsFor.name} 
          onClose={() => setManagingVariationsFor(null)} 
        />
      )}
    </div>
  );
}
