import { Link, useParams } from 'react-router-dom';
import { Star, ShoppingCart, Minus, Plus, Facebook, Twitter, Instagram, Linkedin, Youtube, Mail } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'react-toastify';

const ProductDetail = () => {
    const { productId } = useParams();
    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(0);

    // Mock product data - in a real app, this would come from an API
    const product = {
        id: 'weighted-vest',
        name: 'ApexFit Pro Weighted Vest',
        price: 89.99,
        description: 'Elevate your workouts with the ApexFit Pro Weighted Vest. Designed for comfort and durability, this vest adds adjustable resistance to intensify your cardio, strength training, and bodyweight exercises. Ideal for improving endurance, power, and overall fitness.',
        images: [
            '/products/weighted-vest-main.jpg',
            '/products/weighted-vest-folded.jpg',
            '/products/weighted-vest-back.jpg',
            '/products/weighted-vest-squat.jpg'
        ],
        features: [
            'Adjustable weight: 10-50 lbs (removable sandbags)',
            'Breathable and comfortable neoprene fabric',
            'Reflective elements for safety during outdoor use',
            'Evenly distributed weight for balanced training',
            'Heavy-duty stitching and reinforced straps for durability'
        ]
    };

    const relatedProducts = [
        {
            id: 'resistance-bands',
            name: 'ApexFit Resistance Bands',
            price: 10.00,
            image: '/products/resistance-bands.jpg'
        },
        {
            id: 'foam-roller',
            name: 'ApexFit Foam Roller',
            price: 10.00,
            image: '/products/foam-roller.jpg'
        },
        {
            id: 'jump-rope',
            name: 'ApexFit Smart Jump Rope',
            price: 24.00,
            image: '/products/jump-rope.jpg'
        },
        {
            id: 'gym-gloves',
            name: 'ApexFit Gym Gloves',
            price: 24.00,
            image: '/products/gym-gloves.jpg'
        }
    ];

    const increaseQuantity = () => setQuantity(prev => prev + 1);
    const decreaseQuantity = () => setQuantity(prev => prev > 1 ? prev - 1 : 1);

    const addToCart = () => {
        toast.success(`${quantity} ${product.name} added to cart!`);
    };

    const buyNow = () => {
        toast.success('Redirecting to checkout...');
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

                        {/* Login Button */}
                        <Link
                            to="/login"
                            className="bg-[#c53445] text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-[#b02e3d] transition-colors"
                        >
                            Login
                        </Link>
                    </div>
                </div>
            </header>

            {/* Main Product Section */}
            <section className="py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        {/* Product Images */}
                        <div>
                            {/* Main Image */}
                            <div className="bg-gray-200 rounded-lg h-96 flex items-center justify-center mb-4">
                                <span className="text-gray-600 text-lg">Main Product Image</span>
                            </div>

                            {/* Thumbnail Gallery */}
                            <div className="grid grid-cols-4 gap-2">
                                {[1, 2, 3, 4].map((index) => (
                                    <div
                                        key={index}
                                        className={`bg-gray-200 rounded-lg h-20 flex items-center justify-center cursor-pointer ${selectedImage === index - 1 ? 'ring-2 ring-[#c53445]' : ''
                                            }`}
                                        onClick={() => setSelectedImage(index - 1)}
                                    >
                                        <span className="text-gray-600 text-xs">Thumb {index}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Product Details */}
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-4">
                                {product.name}
                            </h1>
                            <p className="text-[#c53445] font-bold text-2xl mb-6">
                                ${product.price}
                            </p>
                            <p className="text-gray-600 leading-relaxed mb-8">
                                {product.description}
                            </p>

                            {/* Key Features */}
                            <div className="mb-8">
                                <h3 className="text-lg font-bold text-gray-900 mb-4">Key Features</h3>
                                <ul className="space-y-2">
                                    {product.features.map((feature, index) => (
                                        <li key={index} className="flex items-start">
                                            <div className="w-2 h-2 bg-[#c53445] rounded-full mr-3 mt-2 flex-shrink-0"></div>
                                            <span className="text-gray-700">{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Quantity Selector */}
                            <div className="mb-8">
                                <label className="block text-sm font-medium text-gray-900 mb-2">
                                    Quantity:
                                </label>
                                <div className="flex items-center space-x-3">
                                    <button
                                        onClick={decreaseQuantity}
                                        className="w-8 h-8 border border-gray-300 rounded flex items-center justify-center hover:bg-gray-50"
                                    >
                                        <Minus className="h-4 w-4" />
                                    </button>
                                    <input
                                        type="number"
                                        value={quantity}
                                        onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                                        className="w-16 text-center border border-gray-300 rounded py-1"
                                        min="1"
                                    />
                                    <button
                                        onClick={increaseQuantity}
                                        className="w-8 h-8 border border-gray-300 rounded flex items-center justify-center hover:bg-gray-50"
                                    >
                                        <Plus className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="space-y-3">
                                <button
                                    onClick={buyNow}
                                    className="w-full bg-[#c53445] text-white py-3 px-6 rounded-lg font-medium hover:bg-[#b02e3d] transition-colors"
                                >
                                    Buy Now
                                </button>
                                <button
                                    onClick={addToCart}
                                    className="w-full border border-[#c53445] text-[#c53445] bg-white py-3 px-6 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                                >
                                    Add to Cart
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Related Products */}
            <section className="py-12 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
                        You Might Also Like
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {relatedProducts.map((relatedProduct) => (
                            <Link
                                key={relatedProduct.id}
                                to={`/products/${relatedProduct.id}`}
                                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                            >
                                <div className="aspect-square bg-gray-200 flex items-center justify-center">
                                    <span className="text-gray-600 text-sm">Product Image</span>
                                </div>
                                <div className="p-4">
                                    <h3 className="font-bold text-gray-900 mb-2">
                                        {relatedProduct.name}
                                    </h3>
                                    <p className="text-[#c53445] font-bold">
                                        ${relatedProduct.price}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-white border-t py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-center">
                        <div className="flex space-x-6 mb-4 md:mb-0">
                            <Link to="/" className="text-gray-600 hover:text-[#c53445]">ApexFit</Link>
                            <Link to="/support" className="text-gray-600 hover:text-[#c53445]">Support</Link>
                            <Link to="/legal" className="text-gray-600 hover:text-[#c53445]">Legal</Link>
                        </div>
                        <div className="flex space-x-4">
                            <Facebook className="h-5 w-5 text-gray-600 hover:text-[#c53445] cursor-pointer" />
                            <Twitter className="h-5 w-5 text-gray-600 hover:text-[#c53445] cursor-pointer" />
                            <Instagram className="h-5 w-5 text-gray-600 hover:text-[#c53445] cursor-pointer" />
                            <Linkedin className="h-5 w-5 text-gray-600 hover:text-[#c53445] cursor-pointer" />
                            <Youtube className="h-5 w-5 text-gray-600 hover:text-[#c53445] cursor-pointer" />
                            <Mail className="h-5 w-5 text-gray-600 hover:text-[#c53445] cursor-pointer" />
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default ProductDetail;
