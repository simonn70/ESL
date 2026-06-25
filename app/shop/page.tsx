'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import ShopHeader from '@/components/shop/ShopHeader';
import ShopFooter from '@/components/shop/ShopFooter';
import { useCartStore } from '@/lib/cartStore';

interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  mainImage: string;
  images: string[];
  category: string;
  tags: string[];
  stock: number;
  discount?: number;
  variants?: { size: string; stock: number; }[];
}

interface ProductCardProps {
  product: Product;
  index: number;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, index }) => {
  const { addToCart, setCartOpen } = useCartStore();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Check if product is in stock
    if (product.stock <= 0) {
      alert('This product is out of stock');
      return;
    }
    
    // Convert product format for cart
    const cartProduct = {
      id: product._id,
      name: product.name,
      price: product.price,
      image: product.mainImage,
      stock: product.stock
    };
    
    addToCart(cartProduct, 1);
    setCartOpen(true);
  };

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock <= 5 && product.stock > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link href={`/product/${product._id}`} className="group block">
        <div className="relative bg-[#f5f5f5] aspect-[3/4] mb-4 overflow-hidden">
          {/* Stock Badge */}
          {isOutOfStock ? (
            <div className="absolute top-3 left-3 bg-red-600 text-white px-3 py-1 text-xs font-medium z-10">
              Out of Stock
            </div>
          ) : isLowStock ? (
            <div className="absolute top-3 left-3 bg-orange-600 text-white px-3 py-1 text-xs font-medium z-10">
              Low Stock ({product.stock})
            </div>
          ) : product.discount ? (
            <div className="absolute top-3 left-3 bg-black text-white px-3 py-1 text-xs font-medium z-10">
              {product.discount}% off
            </div>
          ) : null}

          {/* Stock Count */}
          {!isOutOfStock && (
            <div className="absolute top-3 right-3 bg-black/70 text-white px-2 py-1 text-xs z-10">
              {product.stock} left
            </div>
          )}

          {/* Product Image */}
          <Image
            src={product.mainImage}
            alt={product.name}
            fill
            className={`object-cover object-center transition-transform duration-500 group-hover:scale-105 ${
              isOutOfStock ? 'grayscale opacity-60' : ''
            }`}
          />

          {/* Quick Add Button */}
          {!isOutOfStock && (
            <div className="absolute bottom-0 left-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <button
                onClick={handleAddToCart}
                className="w-full bg-black text-white py-3 text-sm font-medium uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-gray-800 transition-colors"
              >
                <ShoppingBag size={16} />
                Add to Bag
              </button>
            </div>
          )}
        </div>

        {/* Product Info */}
        <h3 className="text-base font-normal text-gray-900 mb-1">
          {product.name}
        </h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-900">
              GH₵{product.price.toLocaleString()}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-sm text-gray-400 line-through">
                GH₵{product.originalPrice.toLocaleString()}
              </span>
            )}
          </div>
          <div className="text-xs text-gray-500">
            {isOutOfStock ? 'Out of Stock' : `${product.stock} in stock`}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

const ShopPageContent = () => {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');
  const [activeCategory, setActiveCategory] = useState<'all' | 'men' | 'women'>('all');
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch all products on component mount
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      if (response.ok) {
        const data = await response.json();
        setAllProducts(data.products || []);
        // Set initial filtered products
        if (categoryParam === 'men' || categoryParam === 'women') {
          setActiveCategory(categoryParam);
          setFilteredProducts((data.products || []).filter((p: Product) => 
            p.category.toLowerCase() === categoryParam.toLowerCase()
          ));
        } else {
          setActiveCategory('all');
          setFilteredProducts(data.products || []);
        }
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle category changes from URL params
  useEffect(() => {
    if (allProducts.length > 0) {
      if (categoryParam === 'men' || categoryParam === 'women') {
        setActiveCategory(categoryParam);
        setFilteredProducts(allProducts.filter(p => 
          p.category.toLowerCase() === categoryParam.toLowerCase()
        ));
      } else {
        setActiveCategory('all');
        setFilteredProducts(allProducts);
      }
    }
  }, [categoryParam, allProducts]);

  const handleCategoryChange = (category: 'all' | 'men' | 'women') => {
    setActiveCategory(category);
    if (category === 'all') {
      setFilteredProducts(allProducts);
    } else {
      setFilteredProducts(allProducts.filter(p => 
        p.category.toLowerCase() === category.toLowerCase()
      ));
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <ShopHeader />

      <section className="py-12 md:py-16">
        <div className="container-custom">
          <div className="grid lg:grid-cols-[280px_1fr] gap-12">
            {/* Left Sidebar */}
            <aside>
              <p className="text-sm text-gray-500 italic mb-2">
                Everything, everywhere, all at once!
              </p>
              <h1 className="font-playfair text-3xl md:text-4xl mb-8">
                Shop by category
              </h1>

              {/* Category Filter */}
              <nav className="space-y-0">
                <button
                  onClick={() => handleCategoryChange('all')}
                  className={`block w-full text-left py-3 text-base border-b border-gray-200 transition-all ${
                    activeCategory === 'all'
                      ? 'font-medium bg-black text-white px-4 -mx-4 border-black'
                      : 'text-gray-700 hover:text-black'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => handleCategoryChange('men')}
                  className={`block w-full text-left py-3 text-base border-b border-gray-200 transition-all ${
                    activeCategory === 'men'
                      ? 'font-medium bg-black text-white px-4 -mx-4 border-black'
                      : 'text-gray-700 hover:text-black'
                  }`}
                >
                  Men
                </button>
                <button
                  onClick={() => handleCategoryChange('women')}
                  className={`block w-full text-left py-3 text-base border-b border-gray-200 transition-all ${
                    activeCategory === 'women'
                      ? 'font-medium bg-black text-white px-4 -mx-4 border-black'
                      : 'text-gray-700 hover:text-black'
                  }`}
                >
                  Women
                </button>
              </nav>
            </aside>

            {/* Products Grid */}
            <div>
              {loading ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="bg-gray-200 aspect-[3/4] mb-4 rounded-lg"></div>
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredProducts.map((product, index) => (
                    <ProductCard key={product._id} product={product} index={index} />
                  ))}
                </div>
              )}

              {/* Empty State */}
              {!loading && filteredProducts.length === 0 && (
                <div className="text-center py-16">
                  <p className="text-gray-500 text-lg">No products found in this category.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <ShopFooter />
    </div>
  );
};

const ShopPage = () => {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    }>
      <ShopPageContent />
    </Suspense>
  );
};

export default ShopPage;
