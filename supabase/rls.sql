alter table public.profiles enable row level security;
alter table public.member_levels enable row level security;
alter table public.products enable row level security;
alter table public.course_modules enable row level security;
alter table public.lessons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.posts enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create policy "Profiles can read own profile"
on public.profiles for select
to authenticated
using (id = auth.uid() or public.is_admin());

create policy "Profiles can update own basic profile"
on public.profiles for update
to authenticated
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

create policy "Admins manage profiles"
on public.profiles for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Anyone can read member levels"
on public.member_levels for select
to anon, authenticated
using (true);

create policy "Admins manage member levels"
on public.member_levels for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Anyone can read published products"
on public.products for select
to anon, authenticated
using (status = 'published' or public.is_admin());

create policy "Admins manage products"
on public.products for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Anyone can read modules of published products"
on public.course_modules for select
to anon, authenticated
using (
  exists (
    select 1 from public.products
    where products.id = course_modules.product_id
      and (products.status = 'published' or public.is_admin())
  )
);

create policy "Admins manage modules"
on public.course_modules for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Read preview lessons or enrolled lessons"
on public.lessons for select
to anon, authenticated
using (
  is_preview = true
  or public.is_admin()
  or exists (
    select 1
    from public.course_modules cm
    join public.enrollments e on e.product_id = cm.product_id
    where cm.id = lessons.module_id
      and e.user_id = auth.uid()
      and e.status = 'active'
  )
);

create policy "Admins manage lessons"
on public.lessons for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Users can read own orders"
on public.orders for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy "Users can create pending orders"
on public.orders for insert
to authenticated
with check (user_id = auth.uid() and status = 'pending');

create policy "Admins manage orders"
on public.orders for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Users can read own order items"
on public.order_items for select
to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.orders
    where orders.id = order_items.order_id
      and orders.user_id = auth.uid()
  )
);

create policy "Users can create own order items"
on public.order_items for insert
to authenticated
with check (
  exists (
    select 1 from public.orders
    where orders.id = order_items.order_id
      and orders.user_id = auth.uid()
      and orders.status = 'pending'
  )
);

create policy "Admins manage order items"
on public.order_items for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Users can read own enrollments"
on public.enrollments for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy "Admins manage enrollments"
on public.enrollments for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Users can read own lesson progress"
on public.lesson_progress for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy "Users can update own lesson progress"
on public.lesson_progress for insert
to authenticated
with check (user_id = auth.uid());

create policy "Users can edit own lesson progress"
on public.lesson_progress for update
to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

create policy "Anyone can read published posts"
on public.posts for select
to anon, authenticated
using (status = 'published' or public.is_admin());

create policy "Admins manage posts"
on public.posts for all
to authenticated
using (public.is_admin())
with check (public.is_admin());
