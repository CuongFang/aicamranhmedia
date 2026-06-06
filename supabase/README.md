# Supabase setup cho Cam Ranh AI Academy

Thư mục này chứa SQL để tạo backend Supabase cho website/PWA bán khóa học AI, dịch vụ AI, CMS mini và dashboard học viên.

## Thứ tự chạy trong Supabase SQL Editor

1. Chạy `schema.sql`
2. Chạy `rls.sql`
3. Chạy `seed.sql`

## Biến môi trường Next.js

Tạo file `.env.local` ở root project:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Bảng chính

- `profiles`: hồ sơ người dùng/học viên/admin, liên kết `auth.users`.
- `products`: khóa học, dịch vụ, tài khoản, template.
- `course_modules`: module trong khóa học.
- `lessons`: bài học trong module.
- `enrollments`: sản phẩm/khóa học học viên đã sở hữu.
- `lesson_progress`: tiến độ từng bài.
- `orders`: đơn hàng.
- `order_items`: sản phẩm trong đơn hàng.
- `posts`: bài viết CMS/blog.
- `member_levels`: cấu hình cấp độ học viên.

## Ghi chú production

- Checkout hiện trong frontend là demo. Khi production cần backend/payment webhook để xác nhận PayOS/VNPay/MoMo trước khi tạo `enrollments`.
- Admin role đang dựa trên `profiles.role = 'admin'`. Hãy tự set admin đầu tiên bằng SQL sau khi user đăng ký.
- Không expose service role key ở frontend.
