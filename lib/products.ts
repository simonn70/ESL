import { Product } from './cartStore';

export const products: Product[] = [
  {
    id: '1',
    name: 'Trousers or long pants',
    price: 145.00,
    originalPrice: 220.00,
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&h=800&fit=crop',
    category: 'women',
    discount: 30,
    description: 'Trousers or long pants offer a perfect balance of style and comfort, suitable for both casual and formal wear.',
    images: [
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&h=800&fit=crop',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&h=800&fit=crop',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=800&fit=crop',
    ]
  },
  {
    id: '2',
    name: 'Luxe all-day tote bag',
    price: 100.00,
    originalPrice: 150.00,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&h=800&fit=crop',
    category: 'women',
    description: 'Spacious and stylish tote bag perfect for work or weekend. Features premium leather and elegant hardware.',
    images: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&h=800&fit=crop',
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&h=800&fit=crop',
    ]
  },
  {
    id: '3',
    name: 'Floral orange summer dress',
    price: 185.00,
    originalPrice: 195.00,
    image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&h=800&fit=crop',
    category: 'women',
    description: 'The Floral Orange Summer Dress is a radiant blend of elegance and comfort, perfect for warm, sunlit days.',
    images: [
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&h=800&fit=crop',
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=800&fit=crop',
    ]
  },
  {
    id: '4',
    name: 'Designer handbag',
    price: 124.00,
    originalPrice: 130.00,
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&h=800&fit=crop',
    category: 'women',
    description: 'Chic designer handbag with modern design. Sustainable fashion that doesn\'t compromise on style.',
    images: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&h=800&fit=crop',
      'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600&h=800&fit=crop',
    ]
  },
  {
    id: '5',
    name: 'Elegant midi dress',
    price: 155.00,
    originalPrice: 180.00,
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop',
    category: 'women',
    description: 'Elegant midi dress perfect for any occasion. Made from premium materials for lasting comfort.',
    images: [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop',
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&h=800&fit=crop',
    ]
  },
  {
    id: '6',
    name: 'Colorful printed leggings',
    price: 75.00,
    originalPrice: 125.00,
    image: 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=600&h=800&fit=crop',
    category: 'women',
    discount: 40,
    description: 'Vibrant printed leggings that make a statement. Comfortable stretch fabric for all-day wear.',
    images: [
      'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=600&h=800&fit=crop',
    ]
  },
  {
    id: '7',
    name: 'Urban chic leather jacket',
    price: 150.00,
    originalPrice: 160.00,
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&h=800&fit=crop',
    category: 'men',
    discount: 20,
    description: 'Sleek leather jacket that brings urban edge to any outfit. Premium quality with modern styling.',
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&h=800&fit=crop',
      'https://images.unsplash.com/photo-1520975954732-35dd22299614?w=600&h=800&fit=crop',
    ]
  },
  {
    id: '8',
    name: 'Classic denim jeans',
    price: 95.00,
    originalPrice: 110.00,
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&h=800&fit=crop',
    category: 'men',
    description: 'Classic denim jeans with perfect fit. Timeless style meets modern comfort.',
    images: [
      'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&h=800&fit=crop',
    ]
  },
  {
    id: '9',
    name: 'Premium cotton shirt',
    price: 85.00,
    originalPrice: 100.00,
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&h=800&fit=crop',
    category: 'men',
    description: 'Premium cotton shirt with unique pattern. Comfortable fit for everyday wear.',
    images: [
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&h=800&fit=crop',
    ]
  },
  {
    id: '10',
    name: 'Bold edge sunglasses',
    price: 130.00,
    originalPrice: 135.00,
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&h=800&fit=crop',
    category: 'women',
    description: 'Statement sunglasses with bold frames. UV protection meets high fashion design.',
    images: [
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&h=800&fit=crop',
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&h=800&fit=crop',
    ]
  },
];

export const getProductById = (id: string): Product | undefined => {
  return products.find(product => product.id === id);
};

export const getProductsByCategory = (category: 'men' | 'women'): Product[] => {
  return products.filter(product => product.category === category);
};
