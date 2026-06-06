create extension if not exists "pgcrypto";

create type public.user_role as enum ('student', 'admin');
create type public.product_type as enum ('course', 'service', 'account', 'template');
create type public.product_status as enum ('draft', 'published', 'archived');
create type public.order_status as enum ('pending', 'paid', 'cancelled', 'refunded');
create type public.post_status as enum ('draft', 'published', 'archived');
create type public.course_level as enum ('Starter', 'Foundation', 'Pro', 'Business');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null unique,
  role public.user_role not null default 'student',
  level public.course_level not null default 'Starter',
  points integer not null default 0 check (points >= 0),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.member_levels (
  id public.course_level primary key,
  min_points integer not null default 0 check (min_points >= 0),
  title text not null,
  benefits text[] not null default '{}'
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  type public.product_type not null,
  level public.course_level not null default 'Starter',
  price integer not null check (price >= 0),
  original_price integer check (original_price is null or original_price >= price),
  badge text not null default 'AI',
  description text not null,
  audience text not null default '',
  outcome text not null default '',
  duration text not null default 'Linh hoạt',
  lessons_count integer not null default 0 check (lessons_count >= 0),
  points integer not null default 0 check (points >= 0),
  includes text[] not null default '{}',
  featured boolean not null default false,
  status public.product_status not null default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.course_modules (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  title text not null,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.course_modules(id) on delete cascade,
  title text not null,
  content text not null default '',
  video_url text,
  duration_minutes integer not null default 0 check (duration_minutes >= 0),
  points integer not null default 10 check (points >= 0),
  sort_order integer not null default 0,
  is_preview boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  payment_method text not null default 'manual',
  status public.order_status not null default 'pending',
  total integer not null default 0 check (total >= 0),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  product_name text not null,
  product_type public.product_type not null,
  unit_price integer not null check (unit_price >= 0),
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now()
);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  earned_points integer not null default 0 check (earned_points >= 0),
  status text not null default 'active',
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (user_id, product_id)
);

create table public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  enrollment_id uuid not null references public.enrollments(id) on delete cascade,
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  category text not null default 'AI Thực Dụng',
  status public.post_status not null default 'draft',
  author_id uuid references public.profiles(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create trigger posts_set_updated_at
before update on public.posts
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create index products_type_idx on public.products(type);
create index products_status_idx on public.products(status);
create index enrollments_user_id_idx on public.enrollments(user_id);
create index orders_user_id_idx on public.orders(user_id);
create index posts_status_idx on public.posts(status);
