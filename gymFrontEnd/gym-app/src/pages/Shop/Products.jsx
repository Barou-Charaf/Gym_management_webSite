import { Link } from 'react-router-dom';
import { Star, ShoppingCart, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'react-toastify';

const Products = () => {
    const [cartCount, setCartCount] = useState(0);
    const [selectedCategory, setSelectedCategory] = useState('All Categories');
    const [selectedPrice, setSelectedPrice] = useState('All Prices');
    const [selectedSort, setSelectedSort] = useState('Sort By');

    const products = [
        {
            id: 'shaker-bottle',
            name: 'ApexFit Premium Shaker Bottle',
            price: 19.99,
            image: '/products/shaker-bottle.jpg',
            category: 'Accessories'
        },
        {
            id: 'performance-tshirt',
            name: 'ApexFit Performance T-Shirt',
            price: 34.50,
            image: '/products/performance-tshirt.jpg',
            category: 'Apparel'
        },
        {
            id: 'lifting-gloves',
            name: 'ApexFit Ergonomic Lifting Gloves',
            price: 29.99,
            image: '/products/lifting-gloves.jpg',
            category: 'Accessories'
        },
        {
            id: 'resistance-bands',
            name: 'ApexFit Resistance Band Set',
            price: 49.00,
            image: '/products/resistance-bands.jpg',
            category: 'Equipment'
        },
        {
            id: 'hydration-jug',
            name: 'ApexFit Hydration Jug 2.2L',
            price: 24.95,
            image: '/products/hydration-jug.jpg',
            category: 'Accessories'
        },
        {
            id: 'sport-socks',
            name: 'ApexFit Sport Socks (3-Pack)',
            price: 14.99,
            image: '/products/sport-socks.jpg',
            category: 'Apparel'
        },
        {
            id: 'gym-towel',
            name: 'ApexFit Microfiber Gym Towel',
            price: 12.00,
            image: '/products/gym-towel.jpg',
            category: 'Accessories'
        },
        {
            id: 'protein-blend',
            name: 'ApexFit Protein Blend (Vanilla)',
            price: 59.99,
            image: '/products/protein-blend.jpg',
            category: 'Nutrition'
        }
    ];

    const addToCart = (product) => {
        setCartCount(prev => prev + 1);
        toast.success(`${product.name} added to cart!`);
    };

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <header className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo */}
                        <Link to="/" className="flex items-center space-x-2">
                            <div className="w-6 h-6 bg-[#c53445] rounded-sm flex items-center justify-center">
                                <Star className="h-4 w-4 text-white" />
                            </div>
                            <span className="text-xl font-bold text-[#c53445]">ApexFit</span>
                        </Link>

                        {/* Navigation */}
                        <nav className="hidden md:flex space-x-8">
                            <Link
                                to="/equipment"
                                className="text-gray-900 hover:text-[#c53445] px-3 py-2 text-sm font-medium transition-colors"
                            >
                                Equipment
                            </Link>
                            <Link
                                to="/shop"
                                className="text-[#c53445] px-3 py-2 text-sm font-medium transition-colors"
                            >
                                Shop
                            </Link>
                            <Link
                                to="/trainers"
                                className="text-gray-900 hover:text-[#c53445] px-3 py-2 text-sm font-medium transition-colors"
                            >
                                Trainers
                            </Link>
                        </nav>

                        {/* Login and Cart */}
                        <div className="flex items-center space-x-4">
                            <Link
                                to="/login"
                                className="bg-[#c53445] text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-[#b02e3d] transition-colors"
                            >
                                Login
                            </Link>
                            <div className="relative">
                                <ShoppingCart className="h-6 w-6 text-gray-600" />
                                {cartCount > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-[#c53445] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                                        {cartCount}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Promotional Banner */}
            <section className="bg-pink-50 py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        Elevate Your Training
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Discover our exclusive collection of fitness apparel and gear designed to boost your performance.
                    </p>
                </div>
            </section>

            {/* Products Section */}
            <section className="py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header with Filters */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4 md:mb-0">
                            All Products
                        </h2>

                        {/* Filter Options */}
                        <div className="flex flex-wrap gap-3">
                            {/* Category Filter */}
                            <div className="relative">
                                <select
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                    className="px-4 py-2 border border-gray-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-[#c53445] focus:border-transparent pr-8"
                                >
                                    <option>All Categories</option>
                                    <option>Apparel</option>
                                    <option>Equipment</option>
                                    <option>Accessories</option>
                                    <option>Nutrition</option>
                                </select>
                                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 pointer-events-none" />
                            </div>

                            {/* Price Filter */}
                            <div className="relative">
                                <select
                                    value={selectedPrice}
                                    onChange={(e) => setSelectedPrice(e.target.value)}
                                    className="px-4 py-2 border border-gray-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-[#c53445] focus:border-transparent pr-8"
                                >
                                    <option>All Prices</option>
                                    <option>Under $20</option>
                                    <option>$20 - $50</option>
                                    <option>Over $50</option>
                                </select>
                                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 pointer-events-none" />
                            </div>

                            {/* Sort Filter */}
                            <div className="relative">
                                <select
                                    value={selectedSort}
                                    onChange={(e) => setSelectedSort(e.target.value)}
                                    className="px-4 py-2 border border-gray-300 rounded-lg appearance-none bg-white focus:ring-2 focus:ring-[#c53445] focus:border-transparent pr-8"
                                >
                                    <option>Sort By</option>
                                    <option>Price: Low to High</option>
                                    <option>Price: High to Low</option>
                                    <option>Name: A to Z</option>
                                    <option>Name: Z to A</option>
                                </select>
                                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 pointer-events-none" />
                            </div>
                        </div>
                    </div>

                    {/* Products Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {products.map((product) => (
                            <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                                {/* Product Image */}
                                <Link to={`/products/${product.id}`}>
                                    <div className="aspect-square bg-gray-200 flex items-center justify-center">
                                        <span className="text-gray-600 text-sm">Product Image</span>
                                    </div>
                                </Link>

                                {/* Product Info */}
                                <div className="p-4">
                                    <Link to={`/products/${product.id}`}>
                                        <h3 className="font-bold text-gray-900 mb-2 hover:text-[#c53445] transition-colors">
                                            {product.name}
                                        </h3>
                                    </Link>
                                    <p className="text-[#c53445] font-bold text-lg mb-4">
                                        ${product.price}
                                    </p>

                                    {/* Add to Cart Button */}
                                    <button
                                        onClick={() => addToCart(product)}
                                        className="w-full bg-[#c53445] text-white py-2 px-4 rounded-lg font-medium hover:bg-[#b02e3d] transition-colors"
                                    >
                                        Add to Cart
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Products;
