export type ProductType = 'course' | 'service' | 'account' | 'template';
export type CourseLevel = 'Starter' | 'Foundation' | 'Pro' | 'Business';
export type ProductStatus = 'draft' | 'published' | 'archived';
export type PostStatus = 'draft' | 'published' | 'archived';

export type Product = {
  id: string;
  slug?: string;
  name: string;
  type: ProductType;
  level: CourseLevel;
  price: number;
  originalPrice?: number | null;
  original_price?: number | null;
  badge: string;
  description: string;
  audience: string;
  outcome: string;
  duration: string;
  lessons: number;
  lessons_count?: number;
  points: number;
  featured?: boolean;
  includes: string[];
  status?: ProductStatus;
};

export type Post = {
  id: string;
  slug?: string;
  title: string;
  status: PostStatus | 'draft' | 'published';
  category: string;
  excerpt: string;
  author: string;
  author_id?: string | null;
  publishedAt: string;
  published_at?: string | null;
};

export type Member = {
  id: string;
  name: string;
  full_name?: string;
  email: string;
  level: CourseLevel;
  points: number;
  courses: string[];
};

export type Order = {
  id: string;
  order_code?: string;
  customerName: string;
  customer_name?: string;
  email: string;
  customer_email?: string;
  total: number;
  items: Product[];
  status: 'paid' | 'pending' | 'cancelled' | 'refunded';
};

export type MemberLevel = {
  id: CourseLevel;
  min_points: number;
  title: string;
  benefits: string[];
};
