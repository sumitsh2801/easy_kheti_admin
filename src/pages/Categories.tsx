import { useState } from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import api from '../api';
import { Plus, Edit2, Trash2, LayoutGrid, List as ListIcon, Search, Image as ImageIcon } from 'lucide-react';
import ImageUpload from '../components/ImageUpload';
import Loader from '../components/Loader';
import MobileRowDropdown from '../components/MobileRowDropdown';

export default function Categories() {
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<{name: string; name_hi: string; description: string; description_hi: string; image: File | null}>({
    name: '', name_hi: '', description: '', description_hi: '', image: null
  });
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories', searchQuery],
    queryFn: async () => {
      const res = await api.get(`/admin/marketplace/categories/?search=${searchQuery}`);
      return res.data;
    },
    placeholderData: keepPreviousData
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      return api.post('/admin/marketplace/categories/', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number, data: FormData }) => {
      return api.patch(`/admin/marketplace/categories/${id}/`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/admin/marketplace/categories/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    }
  });

  const resetForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setFormData({ name: '', name_hi: '', description: '', description_hi: '', image: null });
    setPreviewImage(null);
  };

  const handleEdit = (category: any) => {
    setEditingId(category.id);
    setFormData({ 
      name: category.name_en || category.name || '', 
      name_hi: category.name_hi || '', 
      description: category.description_en || category.description || '', 
      description_hi: category.description_hi || '', 
      image: null 
    });
    setPreviewImage(category.image);
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('name', formData.name);
    fd.append('name_hi', formData.name_hi);
    fd.append('description', formData.description);
    fd.append('description_hi', formData.description_hi);
    if (formData.image) {
      fd.append('image', formData.image);
    }

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: fd });
    } else {
      createMutation.mutate(fd);
    }
  };

  if (isLoading && !categories) return <Loader />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-serif font-bold text-[#1D3D33]">Categories</h2>
        <button
          onClick={() => isFormOpen ? resetForm() : setIsFormOpen(true)}
          className="flex items-center space-x-2 bg-[#1D3D33] text-white px-4 py-2 rounded-xl font-medium shadow-md hover:bg-[#152e26]"
        >
          <Plus size={18} />
          <span>{isFormOpen ? 'Close Form' : 'Add Category'}</span>
        </button>
      </div>

      <div className="flex space-x-4 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search categories..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-[#E5E7EB] rounded-xl pl-10 pr-4 py-2 outline-none focus:border-[#1D3D33]"
          />
        </div>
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

      {isFormOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-[#E5E7EB] flex justify-between items-center bg-[#F6F3E6] rounded-t-2xl">
              <h3 className="font-bold text-xl text-[#1D3D33]">{editingId ? 'Edit Category' : 'Add New Category'}</h3>
              <button onClick={resetForm} className="text-gray-500 hover:text-gray-800 bg-gray-200 hover:bg-gray-300 rounded-full p-2 transition-colors">
                <Trash2 size={16} className="hidden" />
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
                className="w-full bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-xl px-4 py-2 outline-none transition-colors"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#1D3D33] mb-1">Name (Hindi)</label>
              <input
                type="text"
                value={formData.name_hi}
                onChange={e => setFormData({ ...formData, name_hi: e.target.value })}
                className="w-full bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-xl px-4 py-2 outline-none transition-colors"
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
                className="w-full bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-xl px-4 py-2 outline-none transition-colors"
                rows={2}
              />
            </div>
            <div className="col-span-1">
              <label className="block text-sm font-semibold text-[#1D3D33] mb-1">Description (Hindi)</label>
              <textarea
                value={formData.description_hi}
                onChange={e => setFormData({ ...formData, description_hi: e.target.value })}
                className="w-full bg-[#F6F3E6] border border-transparent focus:border-[#1D3D33] rounded-xl px-4 py-2 outline-none transition-colors"
                rows={2}
              />
            </div>
                <div className="col-span-2 flex justify-end mt-6 pt-4 border-t border-gray-100 space-x-3">
                  <button type="button" onClick={resetForm} className="px-6 py-2 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors">
                    Cancel
                  </button>
                  <button disabled={createMutation.isPending || updateMutation.isPending} type="submit" className="bg-[#D97925] text-white px-6 py-2 rounded-xl font-bold hover:bg-[#b8651f] shadow-md transition-colors disabled:opacity-50">
                    {editingId ? 'Save Changes' : 'Create Category'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories?.map((cat: any) => (
            <div key={cat.id} className="bg-white rounded-2xl shadow-[0px_2px_12px_rgba(29,61,51,0.06)] overflow-hidden border border-[#E5E7EB] flex flex-col group">
              <div className="h-40 bg-gray-100 relative">
                {cat.image ? (
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <h3 className="font-bold text-[#1D3D33] mb-1">{cat.name}</h3>
                <p className="text-xs text-gray-500 line-clamp-2">{cat.description}</p>
                <div className="mt-4 pt-3 border-t border-gray-100 flex justify-end space-x-2">
                  <button onClick={() => handleEdit(cat)} className="p-1.5 text-gray-500 hover:text-[#3B82F6] hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => { if(confirm('Delete?')) deleteMutation.mutate(cat.id); }} className="p-1.5 text-gray-500 hover:text-[#EF4444] hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                    <Trash2 size={16} />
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
                  <th className="hidden md:table-cell px-6 py-4">Description</th>
                  <th className="px-4 md:px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {categories?.map((cat: any) => (
                  <tr key={cat.id} className="hover:bg-gray-50">
                    <td className="px-4 md:px-6 py-2">
                      {cat.image ? (
                        <img src={cat.image} className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center"><ImageIcon size={16} className="text-gray-400"/></div>
                      )}
                    </td>
                    <td className="px-4 md:px-6 py-4 font-medium text-[#1D3D33]">
                      <div className="flex flex-col">
                        <span>{cat.name}</span>
                        {cat.name_hi && <span className="text-xs text-gray-500 font-normal">{cat.name_hi}</span>}
                      </div>
                    </td>
                    <td className="hidden md:table-cell px-6 py-4 text-gray-500 max-w-xs truncate">{cat.description}</td>
                    <td className="px-4 md:px-6 py-4 text-right">
                      <div className="hidden md:flex justify-end items-center space-x-2">
                        <button onClick={() => handleEdit(cat)} className="p-2 text-gray-500 hover:text-[#3B82F6] hover:bg-blue-50 rounded-lg transition-colors">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => { if(confirm('Delete?')) deleteMutation.mutate(cat.id); }} className="p-2 text-gray-500 hover:text-[#EF4444] hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <MobileRowDropdown>
                        <div className="px-4 py-2 border-b border-gray-100 mb-2">
                          <span className="text-gray-500 text-xs block mb-1">Description:</span>
                          <span className="text-sm text-gray-700 block whitespace-normal">{cat.description || 'No description provided'}</span>
                        </div>
                        <button onClick={() => handleEdit(cat)} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2">
                          <Edit2 size={16} className="text-[#3B82F6]" />
                          <span>Edit Category</span>
                        </button>
                        <button onClick={() => { if(confirm('Delete?')) deleteMutation.mutate(cat.id); }} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2">
                          <Trash2 size={16} />
                          <span>Delete</span>
                        </button>
                      </MobileRowDropdown>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
