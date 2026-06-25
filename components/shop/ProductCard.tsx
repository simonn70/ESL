'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import { Product } from '@/lib/cartStore';
import { useCartStore } from '@/lib/cartStore';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, setCartOpen } = useCartStore();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart(product, 1);
    setCartOpen(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="group"
    >
      <Link href={`/product/${product.id}`}>
        <div className="relative aspect-[3/4] bg-cream rounded-2xl overflow-hidden mb-4">
          {/* Discount Badge */}
          {product.discount && (
            <div className="absolute top-4 left-4 bg-orange text-white px-3 py-1 rounded-full text-sm font-medium z-10">
              {product.discount}% off
            </div>
          )}

          {/* Product Image */}
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />

          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              whileHover={{ scale: 1.05 }}
              onClick={handleAddToCart}
              className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white text-brown px-6 py-3 rounded-full font-medium uppercase text-sm flex items-center gap-2 shadow-lg"
            >
              <ShoppingBag size={18} />
              Shop Now
            </motion.button>
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-2">
          <h3 className="font-medium text-lg group-hover:text-orange transition-colors">
            {product.name}
          </h3>
          <div className="flex items-center gap-3">
            <span className="font-semibold text-orange">
              ${product.price.toFixed(2)} USD
            </span>
            {product.originalPrice > product.price && (
              <span className="text-muted-foreground line-through text-sm">
                ${product.originalPrice.toFixed(2)} USD
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;
