'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ChevronDown, ShoppingBag } from 'lucide-react';
import ShopHeader from '@/components/shop/ShopHeader';
import ShopFooter from '@/components/shop/ShopFooter';
import { useCartStore } from '@/lib/cartStore';

interface Product {
  _id: string;
  name: string;
  description: string;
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

const ProductPage = () => {
  const params = useParams();
  const productId = params.id as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const { addToCart, setCartOpen } = useCartStore();
  
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      const response = await fetch(`/api/products/${productId}`);
      if (response.ok) {
        const data = await response.json();
        setProduct(data.product);
        // Fetch related products from same category
        if (data.product.category) {
          fetchRelatedProducts(data.product.category);
        }
      } else {
        console.error('Product not found');
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedProducts = async (category: string) => {
    try {
      const response = await fetch(`/api/products?category=${category}&limit=3`);
      if (response.ok) {
        const data = await response.json();
        setRelatedProducts(data.products.filter((p: Product) => p._id !== productId));
      }
    } catch (error) {
      console.error('Error fetching related products:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <ShopHeader />
        <div className="container-custom py-24">
          <div className="animate-pulse">
            <div className="grid lg:grid-cols-2 gap-12">
              <div className="bg-gray-200 aspect-square rounded-lg"></div>
              <div className="space-y-4">
                <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                <div className="h-20 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
        <ShopFooter />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-white">
        <ShopHeader />
        <div className="container-custom py-24 text-center">
          <h1 className="font-playfair text-4xl mb-4">Product Not Found</h1>
          <p className="text-gray-500 mb-8">The product you&apos;re looking for doesn&apos;t exist.</p>
          <Link href="/shop" className="bg-black text-white px-8 py-3 text-sm font-medium uppercase tracking-wider">
            Back to Shop
          </Link>
        </div>
        <ShopFooter />
      </div>
    );
  }

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      alert('This product is out of stock');
      return;
    }
    
    const cartItem = {
      id: product._id,
      name: product.name,
      price: product.price,
      image: product.mainImage,
      variant: selectedSize
    };
    
    addToCart(cartItem, quantity);
    setCartOpen(true);
  };

  const productImages = product.images && product.images.length > 0 ? product.images : [product.mainImage];
  const availableSizes = product.variants ? product.variants.filter(v => v.stock > 0).map(v => v.size) : [];
  const isOutOfStock = product.stock <= 0;
  const selectedVariant = product.variants?.find(v => v.size === selectedSize);
  const availableStock = selectedVariant ? selectedVariant.stock : product.stock;

  return (
    <div className="min-h-screen bg-white">
      <ShopHeader />

      <section className="py-8 md:py-12">
        <div className="container-custom">
          <div className="grid lg:grid-cols-[1fr_1.2fr_1fr] gap-8 lg:gap-12">
            {/* Left Column - Product Info */}
            <div className="order-2 lg:order-1">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <h1 className="font-playfair text-3xl md:text-4xl mb-4 leading-tight">
                  {product.name}
                </h1>
                
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-xl">
                    GH₵{product.price.toLocaleString()}
                  </span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="text-gray-400 line-through text-lg">
                      GH₵{product.originalPrice.toLocaleString()}
                    </span>
                  )}
                </div>

                {/* Stock Status */}
                <div className="mb-4">
                  {isOutOfStock ? (
                    <span className="text-red-600 text-sm font-medium">Out of Stock</span>
                  ) : availableStock <= 5 ? (
                    <span className="text-orange-600 text-sm font-medium">Only {availableStock} left in stock</span>
                  ) : (
                    <span className="text-green-600 text-sm font-medium">{availableStock} in stock</span>
                  )}
                </div>

                <p className="text-gray-600 leading-relaxed">
                  {product.description || 'No description available.'}
                </p>
              </motion.div>
            </div>

            {/* Center Column - Main Image */}
            <div className="order-1 lg:order-2">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="relative bg-[#f5f5f5] aspect-[3/4]"
              >
                {product.discount && (
                  <div className="absolute top-4 left-4 bg-black text-white px-4 py-1 text-sm font-medium z-10">
                    {product.discount}% off
                  </div>
                )}
                <Image
                  src={productImages[activeImageIndex]}
                  alt={product.name}
                  fill
                  className="object-cover object-center"
                  priority
                />
              </motion.div>
            </div>

            {/* Right Column - Thumbnails & Options */}
            <div className="order-3 flex flex-col lg:flex-row gap-8">
              {/* Thumbnails - Vertical on desktop */}
              <div className="flex lg:flex-col gap-3 order-2 lg:order-1">
                {productImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveImageIndex(index)}
                    className={`relative w-20 h-24 lg:w-24 lg:h-32 overflow-hidden transition-all ${
                      activeImageIndex === index 
                        ? 'ring-2 ring-black' 
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>

              {/* Options - Selects & Add to Cart */}
              <div className="flex-1 order-1 lg:order-2">
                {/* Size Select - only show if variants exist */}
                {availableSizes.length > 0 && (
                  <div className="mb-4">
                    <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">
                      Size
                    </label>
                    <div className="relative">
                      <select
                        value={selectedSize}
                        onChange={(e) => setSelectedSize(e.target.value)}
                        className="w-full appearance-none border border-gray-300 px-4 py-3 pr-10 text-sm bg-white focus:outline-none focus:border-black"
                      >
                        <option value="">Select Size</option>
                        {availableSizes.map(size => (
                          <option key={size} value={size}>{size}</option>
                        ))}
                      </select>
                      <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" />
                    </div>
                  </div>
                )}

                {/* Quantity Selector */}
                <div className="mb-6">
                  <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">
                    Quantity
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 border border-gray-300 flex items-center justify-center hover:border-black transition-colors"
                    >
                      -
                    </button>
                    <span className="w-12 text-center font-medium">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(availableStock, quantity + 1))}
                      className="w-10 h-10 border border-gray-300 flex items-center justify-center hover:border-black transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Add to Bag Button */}
                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className={`w-full mb-4 py-4 text-sm font-medium uppercase tracking-wider transition-colors flex items-center justify-center gap-2 ${
                    isOutOfStock 
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-black text-white hover:bg-gray-800'
                  }`}
                >
                  <ShoppingBag size={16} />
                  {isOutOfStock ? 'Out of Stock' : 'Add to Bag'}
                </button>

                <p className="text-sm text-gray-500">
                  Shipping costs handled by client. Free returns within 30 days for Ghana orders.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Details Accordion */}
      <section className="py-12 border-t border-gray-200">
        <div className="container-custom">
          <div className="max-w-3xl">
            <details className="border-b border-gray-200 py-4" open>
              <summary className="cursor-pointer text-sm font-medium uppercase tracking-wider flex justify-between items-center">
                Product Description
                <ChevronDown size={16} />
              </summary>
              <div className="pt-4 text-gray-600 text-sm leading-relaxed">
                <p>{product.description || 'No description available.'}</p>
                <p className="mt-4">
                  Designed with attention to detail, this piece combines style with functionality. 
                  Perfect for any occasion, it&apos;s a versatile addition to your wardrobe that you&apos;ll 
                  reach for again and again.
                </p>
              </div>
            </details>
            <details className="border-b border-gray-200 py-4">
              <summary className="cursor-pointer text-sm font-medium uppercase tracking-wider flex justify-between items-center">
                Key Features
                <ChevronDown size={16} />
              </summary>
              <div className="pt-4 text-gray-600 text-sm leading-relaxed">
                <ul className="list-disc list-inside space-y-2">
                  <li>Premium quality materials</li>
                  <li>Comfortable fit for all-day wear</li>
                  <li>Timeless design</li>
                  <li>Easy to pair with other items</li>
                </ul>
              </div>
            </details>
            <details className="border-b border-gray-200 py-4">
              <summary className="cursor-pointer text-sm font-medium uppercase tracking-wider flex justify-between items-center">
                Care Instructions
                <ChevronDown size={16} />
              </summary>
              <div className="pt-4 text-gray-600 text-sm leading-relaxed">
                <ul className="list-disc list-inside space-y-2">
                  <li>Machine wash cold with similar colors</li>
                  <li>Do not bleach</li>
                  <li>Tumble dry low</li>
                  <li>Iron on low heat if needed</li>
                </ul>
              </div>
            </details>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="py-16 bg-[#faf9f7]">
          <div className="container-custom">
            <h2 className="font-playfair text-3xl mb-8">You may also like</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {relatedProducts.map((relProduct) => (
                <Link key={relProduct._id} href={`/product/${relProduct._id}`} className="group block">
                  <div className="relative bg-[#f5f5f5] aspect-[3/4] mb-4 overflow-hidden">
                    {relProduct.discount && (
                      <div className="absolute top-3 left-3 bg-black text-white px-3 py-1 text-xs font-medium z-10">
                        {relProduct.discount}% off
                      </div>
                    )}
                    <Image
                      src={relProduct.mainImage}
                      alt={relProduct.name}
                      fill
                      className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="text-base font-normal text-gray-900 mb-1">
                    {relProduct.name}
                  </h3>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-900">
                      GH₵{relProduct.price.toLocaleString()}
                    </span>
                    {relProduct.originalPrice && relProduct.originalPrice > relProduct.price && (
                      <span className="text-sm text-gray-400 line-through">
                        GH₵{relProduct.originalPrice.toLocaleString()}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <ShopFooter />
    </div>
  );
};

export default ProductPage;
