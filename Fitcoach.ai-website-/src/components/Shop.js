import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from './Navigation';

const Shop = () => {
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [sortBy, setSortBy] = useState('featured');
  const [showCheckout, setShowCheckout] = useState(false);
  const [userPoints, setUserPoints] = useState(0);
  const [showProductModal, setShowProductModal] = useState(false);
  const [discountPoints, setDiscountPoints] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const storedCart = JSON.parse(localStorage.getItem('shopCart') || '[]');
    const storedPoints = localStorage.getItem('userPoints') || '0';
    setCart(storedCart);
    setUserPoints(parseInt(storedPoints));
  }, []);

  // Product categories and items
  const categories = [
    { id: 'all', name: 'All Products', icon: '🛍️' },
    { id: 'supplements', name: 'Supplements', icon: '💊' },
    { id: 'equipment', name: 'Equipment', icon: '🏋️' },
    { id: 'apparel', name: 'Apparel', icon: '👕' },
    { id: 'nutrition', name: 'Nutrition', icon: '🥗' },
    { id: 'premium', name: 'Premium', icon: '⭐' }
  ];

  const products = [
    // Supplements
    {
      id: 1,
      name: 'Optimum Nutrition Gold Standard Whey',
      category: 'supplements',
      price: 3799,
      originalPrice: 4999,
      image: '/whey protiens.webp',
      rating: 4.8,
      reviews: 1250,
      description: 'Premium whey protein isolate for muscle building',
      brand: 'Optimum Nutrition',
      inStock: true,
      discount: 25,
      affiliateLink: '/product/optimum-nutrition-whey-protein',
      currency: '₹'
    },
    {
      id: 2,
      name: 'Creatine Monohydrate 300g',
      category: 'supplements',
      price: 1599,
      originalPrice: 2099,
      image: '/creatine.jpg',
      rating: 4.7,
      reviews: 890,
      description: 'Pure creatine for strength and power',
      brand: 'MuscleTech',
      inStock: true,
      discount: 24,
      affiliateLink: '/product/muscletech-creatine-monohydrate',
      currency: '₹'
    },
    {
      id: 3,
      name: 'Pre-Workout Energy Boost',
      category: 'supplements',
      price: 2749,
      originalPrice: 3299,
      image: '/energy boost.avif',
      rating: 4.6,
      reviews: 650,
      description: 'High-energy pre-workout formula',
      brand: 'Cellucor',
      inStock: true,
      discount: 18,
      affiliateLink: '/product/cellucor-c4-pre-workout',
      currency: '₹'
    },

    // Equipment
    {
      id: 4,
      name: 'Adjustable Dumbbells Set',
      category: 'equipment',
      price: 24999,
      originalPrice: 32999,
      image: '/dumbells.webp',
      rating: 4.9,
      reviews: 420,
      description: 'Space-saving adjustable dumbbells 5-50lbs',
      brand: 'Bowflex',
      inStock: true,
      discount: 25,
      affiliateLink: '/product/bowflex-adjustable-dumbbells',
      currency: '₹'
    },
    {
      id: 5,
      name: 'Resistance Bands Kit',
      category: 'equipment',
      price: 2099,
      originalPrice: 2899,
      image: '/resist bands.webp',
      rating: 4.5,
      reviews: 780,
      description: 'Complete resistance training system',
      brand: 'TRX',
      inStock: true,
      discount: 29,
      affiliateLink: '/product/trx-resistance-bands-kit',
      currency: '₹'
    },
    {
      id: 6,
      name: 'Premium Yoga Mat',
      category: 'equipment',
      price: 4199,
      originalPrice: 5799,
      image: '/mats.webp',
      rating: 4.7,
      reviews: 920,
      description: 'Eco-friendly non-slip yoga mat',
      brand: 'Manduka',
      inStock: true,
      discount: 29,
      affiliateLink: '/product/manduka-premium-yoga-mat',
      currency: '₹'
    },

    // Apparel
    {
      id: 7,
      name: 'Nike Dri-FIT Training Shirt',
      category: 'apparel',
      price: 2099,
      originalPrice: 2499,
      image: '/tshirt.avif',
      rating: 4.6,
      reviews: 1100,
      description: 'Moisture-wicking performance shirt',
      brand: 'Nike',
      inStock: true,
      discount: 17,
      affiliateLink: '/product/nike-dri-fit-training-shirt',
      currency: '₹'
    },
    {
      id: 8,
      name: 'Adidas Training Shorts',
      category: 'apparel',
      price: 1699,
      originalPrice: 2099,
      image: '/shorts.avif',
      rating: 4.5,
      reviews: 850,
      description: 'Comfortable workout shorts',
      brand: 'Adidas',
      inStock: true,
      discount: 20,
      affiliateLink: '/product/adidas-training-shorts',
      currency: '₹'
    },


    // Nutrition
    {
      id: 9,
      name: 'Premium Protein Bar',
      category: 'nutrition',
      price: 199,
      originalPrice: 249,
      image: '/protien bar.jpg',
      rating: 4.6,
      reviews: 850,
      description: 'High-protein energy bar with natural ingredients',
      brand: 'FitCoach',
      inStock: true,
      discount: 20,
      affiliateLink: '/product/fitcoach-protein-bar',
      currency: '₹'
    },
    {
      id: 10,
      name: 'Organic Protein Bars (12 pack)',
      category: 'nutrition',
      price: 2399,
      originalPrice: 2899,
      image: '/organic protien bars.webp',
      rating: 4.4,
      reviews: 720,
      description: 'Clean protein bars with natural ingredients',
      brand: 'Quest',
      inStock: true,
      discount: 17,
      affiliateLink: '/product/quest-protein-bars',
      currency: '₹'
    },
    {
      id: 11,
      name: 'Multivitamin Complex',
      category: 'nutrition',
      price: 3299,
      originalPrice: 4199,
      image: '/maxirich-daily-multivitamin-strip-of-10-softgel-capsules-6.2-1742195524.webp',
      rating: 4.6,
      reviews: 540,
      description: 'Complete daily vitamin supplement',
      brand: 'Garden of Life',
      inStock: true,
      discount: 20,
      affiliateLink: '/product/garden-of-life-multivitamin',
      currency: '₹'
    },

    // Premium
    {
      id: 12,
      name: 'FitCoach AI Premium (3 Months)',
      category: 'premium',
      price: 2499,
      originalPrice: 3299,
      image: '⭐',
      rating: 4.9,
      reviews: 2100,
      description: 'Premium AI coaching with advanced features',
      brand: 'FitCoach AI',
      inStock: true,
      discount: 25,
      affiliateLink: '/premium-upgrade',
      currency: '₹'
    },
    {
      id: 13,
      name: 'Personal Training Session (1 Hour)',
      category: 'premium',
      price: 6599,
      originalPrice: 8299,
      image: '🎯',
      rating: 4.8,
      reviews: 340,
      description: 'One-on-one virtual training session',
      brand: 'FitCoach AI',
      inStock: true,
      discount: 20,
      affiliateLink: '/book-session',
      currency: '₹'
    }
  ];

  const filteredProducts = products
    .filter(product => {
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        case 'discount':
          return b.discount - a.discount;
        default:
          return 0;
      }
    });

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.id === product.id);
    let newCart;

    if (existingItem) {
      newCart = cart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      newCart = [...cart, { ...product, quantity: 1 }];
    }

    setCart(newCart);
    localStorage.setItem('shopCart', JSON.stringify(newCart));
  };

  const removeFromCart = (productId) => {
    const newCart = cart.filter(item => item.id !== productId);
    setCart(newCart);
    localStorage.setItem('shopCart', JSON.stringify(newCart));
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity === 0) {
      removeFromCart(productId);
      return;
    }

    const newCart = cart.map(item =>
      item.id === productId
        ? { ...item, quantity: newQuantity }
        : item
    );

    setCart(newCart);
    localStorage.setItem('shopCart', JSON.stringify(newCart));
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  // Discount system: 10 points = 1 rupee
  const calculateDiscount = (points) => {
    return Math.floor(points / 10);
  };

  const getMaxDiscountForProduct = (productPrice) => {
    const maxDiscount = calculateDiscount(userPoints);
    return Math.min(maxDiscount, productPrice);
  };

  const applyDiscount = (originalPrice, discountAmount) => {
    return Math.max(0, originalPrice - discountAmount);
  };

  const proceedToCheckout = () => {
    setShowCart(false);
    setShowCheckout(true);
  };

  const handlePayment = (paymentMethod) => {
    // In a real app, this would integrate with payment processors like Razorpay, PayU, etc.
    const totalPrice = getTotalPrice();

    // Simulate payment processing
    const confirmPayment = window.confirm(
      `Confirm payment of ₹${totalPrice.toLocaleString('en-IN')} via ${paymentMethod}?\n\nProcessing your order...`
    );

    if (confirmPayment) {
      // Simulate order processing
      const orderId = 'FC' + Date.now().toString().slice(-6);

      // Save order to localStorage
      const order = {
        id: orderId,
        items: [...cart],
        total: totalPrice,
        paymentMethod: paymentMethod,
        date: new Date().toISOString(),
        status: 'confirmed'
      };

      const existingOrders = JSON.parse(localStorage.getItem('fitcoachOrders') || '[]');
      const newOrders = [order, ...existingOrders];
      localStorage.setItem('fitcoachOrders', JSON.stringify(newOrders));

      // Clear cart and show success
      setCart([]);
      setShowCheckout(false);
      localStorage.setItem('shopCart', JSON.stringify([]));

      alert(`🎉 Order Confirmed!\n\nOrder ID: ${orderId}\nTotal: ₹${totalPrice.toLocaleString('en-IN')}\n\nYour fitness products will be delivered within 3-5 business days.\n\nThank you for shopping with FitCoach!`);
    }
  };

  const buyNow = (product) => {
    // Direct purchase for single items
    const confirmPurchase = window.confirm(
      `Buy ${product.name} for ₹${product.price.toLocaleString('en-IN')}?\n\nThis will proceed to secure checkout.`
    );

    if (confirmPurchase) {
      // Add to cart and proceed to checkout
      const newCart = [{ ...product, quantity: 1 }];
      setCart(newCart);
      localStorage.setItem('shopCart', JSON.stringify(newCart));
      setShowCheckout(true);
    }
  };

  const ProductCard = ({ product }) => (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-105">
      {/* Product Image & Discount Badge */}
      <div
        className="relative p-4 bg-gray-50 dark:bg-gray-700 cursor-pointer"
        onClick={() => setSelectedProduct(product)}
      >
        <div className="text-4xl text-center mb-2">
          {product.image.startsWith('/') ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-16 h-16 object-cover rounded-lg mx-auto"
            />
          ) : (
            <span>{product.image}</span>
          )}
        </div>
        {product.discount > 0 && (
          <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            -{product.discount}%
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4">
        <div className="mb-2">
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{product.brand}</p>
          <h3
            className="font-semibold text-gray-800 dark:text-white text-sm leading-tight cursor-pointer hover:text-primary"
            onClick={() => setSelectedProduct(product)}
          >
            {product.name}
          </h3>
        </div>

        <p className="text-xs text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">{product.description}</p>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-3">
          <div className="flex text-yellow-400 text-sm">
            {'★'.repeat(Math.floor(product.rating))}
            {'☆'.repeat(5 - Math.floor(product.rating))}
          </div>
          <span className="text-xs text-gray-500">({product.reviews})</span>
        </div>

        {/* Price */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg font-bold text-green-600">₹{product.price.toLocaleString('en-IN')}</span>
          {product.originalPrice > product.price && (
            <span className="text-sm text-gray-500 line-through">₹{product.originalPrice.toLocaleString('en-IN')}</span>
          )}
        </div>

        {/* Buttons */}
        <div className="space-y-2">
          <button
            onClick={() => buyNow(product)}
            disabled={!product.inStock}
            className={`w-full py-2 px-3 rounded-lg font-medium text-sm transition-all duration-200 ${product.inStock
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
          >
            {product.inStock ? 'Buy Now' : 'Out of Stock'}
          </button>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setSelectedProduct(product);
                setShowProductModal(true);
                setDiscountPoints(0);
              }}
              className="flex-1 py-1.5 px-3 rounded-lg border border-gray-300 text-gray-700 dark:text-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium text-sm transition-all duration-200"
            >
              Details
            </button>
            <button
              onClick={() => addToCart(product)}
              disabled={!product.inStock}
              className={`flex-1 py-1.5 px-3 rounded-lg font-medium text-sm transition-all duration-200 ${product.inStock
                ? 'bg-primary text-white hover:bg-primary/90'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 custom-scrollbar">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white dark:bg-gray-800 shadow-sm">
        <div className="p-3 sm:p-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => navigate('/chat')}
              className="text-gray-600 dark:text-gray-300 p-2 hover:scale-105 hover:text-primary transition-all duration-200 ease-out active:scale-95"
            >
              <svg fill="currentColor" height="20px" viewBox="0 0 256 256" width="20px" className="sm:w-6 sm:h-6">
                <path d="M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z"></path>
              </svg>
            </button>

            <h1 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-white">FitCoach Shop</h1>

            <button
              onClick={() => setShowCart(true)}
              className="relative p-2 text-gray-600 dark:text-gray-300 hover:text-primary transition-all duration-200 hover:scale-110 group"
              title="Fit Cart"
            >
              <div className="relative">
                <img
                  src="/fit-cart.png"
                  alt="Fit Cart"
                  className="w-7 h-7 object-contain group-hover:scale-110 transition-transform duration-200"
                />
                {getTotalItems() > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold animate-pulse">
                    {getTotalItems()}
                  </span>
                )}
              </div>
            </button>
          </div>

          {/* Welcome Banner */}
          <div className="bg-gradient-to-r from-green-500 to-blue-600 rounded-xl p-3 text-white mb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">FitCoach Shop</p>
                <p className="text-lg font-bold">Premium Fitness Products</p>
              </div>
              <div className="flex items-center gap-2">
                <img
                  src="/fit-cart.png"
                  alt="Fit Cart"
                  className="w-8 h-8 object-contain filter brightness-0 invert"
                />
                <span className="text-sm font-medium">Fit Cart</span>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative mb-4">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-primary focus:border-primary"
            />
            <svg className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Sort Dropdown */}
          <div className="mb-4">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full py-2 px-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:ring-2 focus:ring-primary focus:border-primary"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="discount">Best Deals</option>
            </select>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="px-3 sm:px-4 pb-3">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all duration-200 ${selectedCategory === category.id
                  ? 'bg-primary text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                  }`}
              >
                <span>{category.icon}</span>
                <span>{category.name}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Products Grid */}
      <main className="flex-1 p-3 sm:p-4">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} found
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">No products found</h3>
            <p className="text-gray-600 dark:text-gray-400">Try adjusting your search or category filter</p>
          </div>
        )}
      </main>

      {/* Shopping Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-t-xl sm:rounded-xl shadow-xl w-full max-w-md max-h-[80vh] flex flex-col">
            {/* Cart Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <img
                  src="/fit-cart.png"
                  alt="Fit Cart"
                  className="w-6 h-6 object-contain"
                />
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Fit Cart</h3>
              </div>
              <button
                onClick={() => setShowCart(false)}
                className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-4">
              {cart.length === 0 ? (
                <div className="text-center py-8">
                  <div className="mb-4 flex justify-center">
                    <img
                      src="/fit-cart.png"
                      alt="Empty Fit Cart"
                      className="w-16 h-16 object-contain opacity-50"
                    />
                  </div>
                  <p className="text-gray-600 dark:text-gray-400">Your Fit Cart is empty</p>
                  <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">Add some fitness products to get started!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className="text-2xl">{item.image}</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 dark:text-white text-sm truncate">{item.name}</p>
                        <p className="text-green-600 font-semibold">₹{item.price.toLocaleString('en-IN')}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-6 h-6 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-sm font-bold"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold"
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-500 hover:text-red-700 ml-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cart Footer */}
            {cart.length > 0 && (
              <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-semibold text-gray-800 dark:text-white">Total:</span>
                  <span className="text-xl font-bold text-green-600">₹{getTotalPrice().toLocaleString('en-IN')}</span>
                </div>
                <button
                  onClick={proceedToCheckout}
                  className="w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 bg-green-600 text-white hover:bg-green-700"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md">
            {/* Checkout Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Secure Checkout</h3>
              <button
                onClick={() => setShowCheckout(false)}
                className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Order Summary */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h4 className="font-semibold text-gray-800 dark:text-white mb-3">Order Summary</h4>
              <div className="space-y-2">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-medium text-gray-800 dark:text-white">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between font-semibold text-lg pt-2 border-t border-gray-200 dark:border-gray-700">
                  <span>Total:</span>
                  <span className="text-green-600">₹{getTotalPrice().toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="p-4">
              <h4 className="font-semibold text-gray-800 dark:text-white mb-4">Choose Payment Method</h4>
              <div className="space-y-3">
                <button
                  onClick={() => handlePayment('Credit Card')}
                  className="w-full flex items-center gap-3 p-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary transition-colors"
                >
                  <div className="text-2xl">💳</div>
                  <div className="text-left">
                    <p className="font-medium text-gray-800 dark:text-white">Credit/Debit Card</p>
                    <p className="text-sm text-gray-500">Visa, Mastercard, American Express</p>
                  </div>
                </button>

                <button
                  onClick={() => handlePayment('Razorpay')}
                  className="w-full flex items-center gap-3 p-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary transition-colors"
                >
                  <div className="text-2xl">💳</div>
                  <div className="text-left">
                    <p className="font-medium text-gray-800 dark:text-white">Razorpay</p>
                    <p className="text-sm text-gray-500">UPI, Cards, Net Banking, Wallets</p>
                  </div>
                </button>

                <button
                  onClick={() => handlePayment('UPI')}
                  className="w-full flex items-center gap-3 p-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary transition-colors"
                >
                  <div className="text-2xl">📱</div>
                  <div className="text-left">
                    <p className="font-medium text-gray-800 dark:text-white">UPI Payment</p>
                    <p className="text-sm text-gray-500">PhonePe, Google Pay, Paytm, BHIM</p>
                  </div>
                </button>

                <button
                  onClick={() => handlePayment('Net Banking')}
                  className="w-full flex items-center gap-3 p-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary transition-colors"
                >
                  <div className="text-2xl">🏦</div>
                  <div className="text-left">
                    <p className="font-medium text-gray-800 dark:text-white">Net Banking</p>
                    <p className="text-sm text-gray-500">All major Indian banks supported</p>
                  </div>
                </button>
              </div>

              <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="text-xs text-blue-800 dark:text-blue-200">
                  🔒 Your payment information is secure and encrypted. We partner with trusted payment processors to ensure your data is protected.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Fit Cart Button */}
      {getTotalItems() > 0 && (
        <button
          onClick={() => setShowCart(true)}
          className="fixed bottom-20 right-4 z-30 bg-primary text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 group"
          title="Open Fit Cart"
        >
          <div className="relative">
            <img
              src="/fit-cart.png"
              alt="Fit Cart"
              className="w-6 h-6 object-contain filter brightness-0 invert group-hover:scale-110 transition-transform duration-200"
            />
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold animate-bounce">
              {getTotalItems()}
            </span>
          </div>
        </button>
      )}

      {/* Product Details Modal with Discount Options */}
      {showProductModal && selectedProduct && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Product Details</h3>
              <button
                onClick={() => {
                  setShowProductModal(false);
                  setSelectedProduct(null);
                  setDiscountPoints(0);
                }}
                className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Product Info */}
            <div className="p-4">
              <div className="text-center mb-4">
                <div className="text-6xl mb-3">
                  {selectedProduct.image.startsWith('/') ? (
                    <img
                      src={selectedProduct.image}
                      alt={selectedProduct.name}
                      className="w-24 h-24 object-cover rounded-lg mx-auto"
                    />
                  ) : (
                    <span>{selectedProduct.image}</span>
                  )}
                </div>
                <h4 className="text-xl font-bold text-gray-800 dark:text-white">{selectedProduct.name}</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{selectedProduct.brand}</p>
                <p className="text-gray-600 dark:text-gray-300 text-sm">{selectedProduct.description}</p>
              </div>

              {/* Rating */}
              <div className="flex items-center justify-center gap-2 mb-4">
                <div className="flex text-yellow-400">
                  {'★'.repeat(Math.floor(selectedProduct.rating))}
                  {'☆'.repeat(5 - Math.floor(selectedProduct.rating))}
                </div>
                <span className="text-sm text-gray-500">({selectedProduct.reviews} reviews)</span>
              </div>

              {/* Price Section */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Original Price:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-green-600">₹{selectedProduct.price.toLocaleString('en-IN')}</span>
                    {selectedProduct.originalPrice > selectedProduct.price && (
                      <span className="text-sm text-gray-500 line-through">₹{selectedProduct.originalPrice.toLocaleString('en-IN')}</span>
                    )}
                  </div>
                </div>

                {/* Discount Section */}
                <div className="border-t border-gray-200 dark:border-gray-600 pt-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Your Points:</span>
                    <span className="text-sm font-semibold text-primary">{userPoints.toLocaleString()} points</span>
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Max Discount:</span>
                    <span className="text-sm font-semibold text-orange-600">₹{getMaxDiscountForProduct(selectedProduct.price)} (10 pts = ₹1)</span>
                  </div>

                  {/* Discount Slider */}
                  <div className="mb-3">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Use Points for Discount: ₹{calculateDiscount(discountPoints)}
                    </label>
                    <input
                      type="range"
                      min="0"
                      max={Math.min(userPoints, selectedProduct.price * 10)}
                      step="10"
                      value={discountPoints}
                      onChange={(e) => setDiscountPoints(parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>0 points</span>
                      <span>{Math.min(userPoints, selectedProduct.price * 10)} points</span>
                    </div>
                  </div>

                  {/* Final Price */}
                  <div className="bg-primary/10 dark:bg-primary/20 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-800 dark:text-white">Final Price:</span>
                      <div className="text-right">
                        <div className="text-xl font-bold text-primary">
                          ₹{applyDiscount(selectedProduct.price, calculateDiscount(discountPoints)).toLocaleString('en-IN')}
                        </div>
                        {discountPoints > 0 && (
                          <div className="text-xs text-green-600">
                            You save ₹{calculateDiscount(discountPoints)} with {discountPoints} points!
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    // Add to cart with discount applied
                    const discountedProduct = {
                      ...selectedProduct,
                      originalPrice: selectedProduct.price,
                      price: applyDiscount(selectedProduct.price, calculateDiscount(discountPoints)),
                      discountApplied: calculateDiscount(discountPoints),
                      pointsUsed: discountPoints
                    };

                    const existingItem = cart.find(item => item.id === selectedProduct.id);
                    let newCart;

                    if (existingItem) {
                      newCart = cart.map(item =>
                        item.id === selectedProduct.id
                          ? { ...discountedProduct, quantity: item.quantity + 1 }
                          : item
                      );
                    } else {
                      newCart = [...cart, { ...discountedProduct, quantity: 1 }];
                    }

                    setCart(newCart);
                    localStorage.setItem('shopCart', JSON.stringify(newCart));

                    // Deduct points if discount was applied
                    if (discountPoints > 0) {
                      const newPoints = userPoints - discountPoints;
                      setUserPoints(newPoints);
                      localStorage.setItem('userPoints', newPoints.toString());
                    }

                    setShowProductModal(false);
                    setSelectedProduct(null);
                    setDiscountPoints(0);
                  }}
                  disabled={!selectedProduct.inStock}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all duration-200 ${selectedProduct.inStock
                    ? 'bg-primary text-white hover:bg-primary/90'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                >
                  {selectedProduct.inStock ? 'Add to Cart' : 'Out of Stock'}
                </button>

                <button
                  onClick={() => {
                    // Buy now with discount
                    const discountedProduct = {
                      ...selectedProduct,
                      originalPrice: selectedProduct.price,
                      price: applyDiscount(selectedProduct.price, calculateDiscount(discountPoints)),
                      discountApplied: calculateDiscount(discountPoints),
                      pointsUsed: discountPoints
                    };

                    const newCart = [{ ...discountedProduct, quantity: 1 }];
                    setCart(newCart);
                    localStorage.setItem('shopCart', JSON.stringify(newCart));

                    // Deduct points if discount was applied
                    if (discountPoints > 0) {
                      const newPoints = userPoints - discountPoints;
                      setUserPoints(newPoints);
                      localStorage.setItem('userPoints', newPoints.toString());
                    }

                    setShowProductModal(false);
                    setSelectedProduct(null);
                    setDiscountPoints(0);
                    setShowCheckout(true);
                  }}
                  disabled={!selectedProduct.inStock}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all duration-200 ${selectedProduct.inStock
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                >
                  {selectedProduct.inStock ? 'Buy Now' : 'Out of Stock'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Navigation currentPage="shop" />
    </div>
  );
};

export default Shop;