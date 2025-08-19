import { useState } from 'react';

const AdminShopProducts = () => {
    const [search, setSearch] = useState('');
    const products = Array.from({ length: 12 }).map((_, i) => ({ id: i + 1, name: ['Ergonomic Office Chair', 'Smart Home Hub', 'Wireless Bluetooth Headphones', 'High Performance Laptop', '4K-Ultra Monitor', 'Mechanical Gaming Keyboard', 'Premium Coffee Maker', 'Noise-Cancelling Earbuds', 'Smart Fitness Tracker', 'External SSD Drive', 'Gaming Mouse', 'Portable Bluetooth Speaker'][i], price: [249, 199, 129, 1399, 399, 129, 99, 79, 179, 149, 59, 89][i], stock: [12, 8, 6, 3, 15, 8, 20, 9, 11, 13, 16, 22][i], status: ['Active', 'Inactive', 'Draft', 'Active', 'Active', 'Active', 'Active', 'Inactive', 'Active', 'Active', 'Draft', 'Active'][i] }));
    const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">Shop Products</h1>
                <div className="flex items-center space-x-2">
                    <div className="relative">
                        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="w-72 pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#c53445]" />
                        <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                    </div>
                    <select className="border rounded px-3 py-2"><option>Category</option></select>
                    <select className="border rounded px-3 py-2"><option>Status</option></select>
                    <select className="border rounded px-3 py-2"><option>Sort by</option></select>
                    <button className="px-4 py-2 bg-[#c53445] text-white rounded hover:bg-[#b02e3d]">Add New Product</button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filtered.map(p => (
                    <div key={p.id} className="bg-white border rounded-lg overflow-hidden">
                        <div className="h-36 bg-gray-100"></div>
                        <div className="p-4 space-y-2">
                            <h3 className="font-medium text-gray-900">{p.name}</h3>
                            <p className="text-gray-700">Price: ${p.price}</p>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">Stock: {p.stock}</span>
                                <span className={`px-2 py-0.5 rounded-full ${p.status === 'Active' ? 'bg-green-100 text-green-800' : p.status === 'Draft' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-700'}`}>{p.status}</span>
                            </div>
                            <div className="flex items-center justify-end space-x-2 pt-2">
                                <button className="px-2 py-1 border rounded text-gray-700 hover:text-[#c53445]"><i className="fas fa-edit"></i></button>
                                <button className="px-2 py-1 border rounded text-red-600"><i className="fas fa-trash"></i></button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AdminShopProducts;
