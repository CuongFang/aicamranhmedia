import { createClient } from './supabase/client';
import { products as fallbackProducts, posts as fallbackPosts } from './data';
import type { Product, Post, MemberLevel } from './types';

/**
 * Normalize a Supabase product row to the Product shape used by the UI.
 */
function normalizeProduct(row: Record<string, unknown>): Product {
  return {
    id: row.id as string,
    slug: (row.slug as string) ?? undefined,
    name: row.name as string,
    type: row.type as Product['type'],
    level: row.level as Product['level'],
    price: row.price as number,
    originalPrice: (row.original_price as number | null) ?? undefined,
    badge: row.badge as string,
    description: row.description as string,
    audience: (row.audience as string) ?? '',
    outcome: (row.outcome as string) ?? '',
    duration: (row.duration as string) ?? 'Linh hoạt',
    lessons: (row.lessons_count as number) ?? 0,
    points: (row.points as number) ?? 0,
    featured: (row.featured as boolean) ?? false,
    includes: (row.includes as string[]) ?? [],
    status: row.status as Product['status'],
  };
}

/**
 * Normalize a Supabase post row to the Post shape used by the UI.
 */
function normalizePost(row: Record<string, unknown>): Post {
  return {
    id: row.id as string,
    slug: (row.slug as string) ?? undefined,
    title: row.title as string,
    status: row.status as Post['status'],
    category: (row.category as string) ?? 'AI Thực Dụng',
    excerpt: (row.excerpt as string) ?? '',
    author: 'Admin',
    publishedAt: row.published_at
      ? new Date(row.published_at as string).toISOString().slice(0, 10)
      : '',
  };
}

/**
 * Fetch published products from Supabase. Falls back to local data on error.
 */
export async function fetchProducts(): Promise<Product[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: true });

    if (error) throw error;
    if (!data || data.length === 0) return fallbackProducts;

    return data.map(normalizeProduct);
  } catch {
    console.warn('[Supabase] Không thể tải products, dùng dữ liệu demo.');
    return fallbackProducts;
  }
}

/**
 * Fetch posts from Supabase (published + draft for admin). Falls back to local data on error.
 */
export async function fetchPosts(): Promise<Post[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    if (!data || data.length === 0) return fallbackPosts;

    return data.map(normalizePost);
  } catch {
    console.warn('[Supabase] Không thể tải posts, dùng dữ liệu demo.');
    return fallbackPosts;
  }
}

/**
 * Fetch member levels from Supabase.
 */
export async function fetchMemberLevels(): Promise<MemberLevel[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('member_levels')
      .select('*')
      .order('min_points', { ascending: true });

    if (error) throw error;
    return (data ?? []) as MemberLevel[];
  } catch {
    console.warn('[Supabase] Không thể tải member levels.');
    return [];
  }
}
