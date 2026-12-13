export type UserRole = "CUSTOMER" | "ADMIN";

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: UserRole;
  isActive?: boolean;
  createdAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  isActive: boolean;
  _count?: { products: number };
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  categoryGroup: string;
  description?: string | null;
  logoUrl?: string | null;
  isActive: boolean;
  _count?: { products: number };
}

export interface ProductImage {
  id: string;
  url: string;
  publicId?: string | null;
  altText?: string | null;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductVariant {
  name: string;
  options: string[];
}

export interface Inventory {
  quantity: number;
  reserved: number;
  lowStockThreshold?: number;
}

export interface Review {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  title?: string | null;
  comment: string;
  createdAt: string;
  user?: { id: string; fullName: string };
  product?: { id: string; name: string; slug: string; images: ProductImage[] };
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand: string;
  brandId?: string | null;
  brandRef?: Brand | null;
  subcategory?: string | null;
  description: string;
  specifications?: Record<string, string> | null;
  price: number;
  discountPrice?: number | null;
  sku: string;
  categoryId: string;
  category?: { id: string; name: string; slug: string };
  variants?: ProductVariant[] | null;
  images: ProductImage[];
  inventory?: Inventory | null;
  reviews?: Review[];
  isFeatured: boolean;
  isTrending: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isActive: boolean;
  avgRating: number;
  reviewCount: number;
  soldCount: number;
}

export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  selectedVariant: string;
  unitPrice: number;
  originalPrice: number;
  lineTotal: number;
  availableStock: number;
  product: {
    id: string;
    name: string;
    slug: string;
    brand: string;
  brandId?: string | null;
  brandRef?: Brand | null;
    isActive: boolean;
    image: string | null;
  };
}

export interface Cart {
  id: string;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  shippingCost: number;
  freeShippingThreshold: number;
  total: number;
  stockIssues: {
    itemId: string;
    productName: string;
    available: number;
    requested: number;
  }[];
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage?: string | null;
  selectedVariant: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface PaymentInfo {
  id?: string;
  provider: string;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  status: "PENDING" | "AUTHORIZED" | "CAPTURED" | "FAILED" | "REFUNDED";
  isSimulated: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  totalAmount: number;
  shippingMethod: string;
  shippingAddress: Record<string, string>;
  notes?: string | null;
  createdAt: string;
  items: OrderItem[];
  payment?: PaymentInfo | null;
  user?: { id?: string; fullName: string; email: string };
}

export interface Coupon {
  id: string;
  code: string;
  description?: string | null;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minOrderAmount: number;
  maxUses?: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt: string;
}
