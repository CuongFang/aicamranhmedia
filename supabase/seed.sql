insert into public.member_levels (id, min_points, title, benefits) values
  ('Starter', 0, 'Người bắt đầu', array['Truy cập tài nguyên miễn phí', 'Prompt pack nhập môn']),
  ('Foundation', 100, 'Học viên nền tảng', array['Dashboard tiến độ', 'Checklist kiểm chứng AI']),
  ('Pro', 250, 'Học viên Pro', array['Template nâng cao', 'Workshop định kỳ']),
  ('Business', 500, 'Đối tác doanh nghiệp', array['Tư vấn workflow', 'Ưu tiên hỗ trợ triển khai'])
on conflict (id) do update set
  min_points = excluded.min_points,
  title = excluded.title,
  benefits = excluded.benefits;

insert into public.products (slug, name, type, level, price, original_price, badge, description, audience, outcome, duration, lessons_count, points, includes, featured, status) values
  (
    'ai-foundation',
    'AI Foundation cho người đi làm',
    'course',
    'Foundation',
    1490000,
    null,
    'Khóa nền tảng',
    'Học cách dùng AI để viết, tóm tắt, lập kế hoạch, phân tích dữ liệu và kiểm chứng đầu ra.',
    'Người mới, nhân sự văn phòng, giáo viên, freelancer',
    'Có bộ workflow cá nhân để xử lý công việc hằng ngày nhanh hơn.',
    '6 tuần',
    28,
    100,
    array['Prompt framework', 'Checklist kiểm chứng', 'Bài tập theo nghề', 'Dashboard tiến độ'],
    true,
    'published'
  ),
  (
    'ai-marketing-automation',
    'AI Marketing Automation',
    'course',
    'Pro',
    1990000,
    2990000,
    'Best seller',
    'Xây workflow tạo content, insight, ads copy, lịch đăng và báo cáo campaign bằng AI.',
    'Marketer, creator, chủ shop, agency nhỏ',
    'Hoàn thiện một campaign content 30 ngày có dashboard đo lường.',
    '8 tuần',
    36,
    140,
    array['200 prompt marketing', 'Content calendar', 'Google Sheets report', 'Live workshop'],
    true,
    'published'
  ),
  (
    'ai-automation-sheets-n8n',
    'AI Automation với Sheets & n8n',
    'course',
    'Pro',
    2490000,
    null,
    'Automation',
    'Tự động hóa form, email, CRM mini và báo cáo với AI, Google Sheets, webhook và n8n.',
    'Operations, sales, marketing ops, founder SME',
    'Có 3 automation mẫu để tái sử dụng trong doanh nghiệp nhỏ.',
    '6 tuần',
    32,
    130,
    array['n8n starter workflows', 'CRM mini', 'Báo cáo tuần', 'Checklist dữ liệu'],
    false,
    'published'
  ),
  (
    'business-ai-audit',
    'Audit workflow AI cho doanh nghiệp',
    'service',
    'Business',
    9900000,
    null,
    'Tư vấn',
    'Khảo sát quy trình, xác định điểm tự động hóa và đề xuất roadmap triển khai AI an toàn.',
    'SME, team marketing/sales/CSKH',
    'Nhận roadmap 30 ngày, ma trận ưu tiên và checklist rủi ro dữ liệu.',
    '10 ngày',
    6,
    60,
    array['Workshop khảo sát', 'Bản đồ quy trình', 'Roadmap AI', 'Báo cáo rủi ro'],
    true,
    'published'
  ),
  (
    'ai-agent-cskh',
    'Setup AI Agent chăm sóc khách hàng',
    'service',
    'Business',
    15900000,
    null,
    'AI Agent',
    'Thiết kế chatbot/agent trả lời FAQ, lấy tri thức sản phẩm, tạo ticket và báo cáo hiệu suất.',
    'Shop online, trung tâm đào tạo, dịch vụ địa phương',
    'Có bản demo AI agent hoạt động với kịch bản CSKH thực tế.',
    '14 ngày',
    8,
    80,
    array['Knowledge base', 'Kịch bản hội thoại', 'Ticket flow', 'Báo cáo hiệu suất'],
    false,
    'published'
  ),
  (
    'prompt-pack-200',
    'Prompt Pack 200 mẫu theo nghề',
    'template',
    'Starter',
    490000,
    null,
    'Digital',
    'Prompt cho marketing, sales, HR, giáo viên, chủ shop và freelancer kèm hướng dẫn chỉnh prompt.',
    'Người muốn áp dụng ngay không cần học dài',
    'Có thư viện prompt để dùng cho việc thật trong tuần đầu.',
    'Trọn đời',
    12,
    50,
    array['200 prompt', 'Template Notion', 'Checklist chỉnh prompt', 'Update 30 ngày'],
    false,
    'published'
  ),
  (
    'ai-toolkit-account',
    'Gói tài khoản AI Toolkit',
    'account',
    'Starter',
    890000,
    null,
    'License',
    'Hỗ trợ thiết lập tài khoản, hướng dẫn dùng công cụ AI phổ biến và checklist bảo mật.',
    'Người mới muốn được setup nhanh',
    'Tài khoản và bộ công cụ AI cá nhân sẵn sàng sử dụng.',
    '30 ngày',
    4,
    40,
    array['Setup tài khoản', 'Hướng dẫn tool', 'Checklist bảo mật', 'Support 7 ngày'],
    false,
    'published'
  )
on conflict (slug) do update set
  name = excluded.name,
  type = excluded.type,
  level = excluded.level,
  price = excluded.price,
  original_price = excluded.original_price,
  badge = excluded.badge,
  description = excluded.description,
  audience = excluded.audience,
  outcome = excluded.outcome,
  duration = excluded.duration,
  lessons_count = excluded.lessons_count,
  points = excluded.points,
  includes = excluded.includes,
  featured = excluded.featured,
  status = excluded.status;

with foundation as (
  select id from public.products where slug = 'ai-foundation'
), module_insert as (
  insert into public.course_modules (product_id, title, description, sort_order)
  select id, 'Nền tảng prompt & kiểm chứng', 'Viết prompt rõ mục tiêu, kiểm tra đầu ra và tránh lỗi dữ liệu.', 1 from foundation
  returning id
)
insert into public.lessons (module_id, title, content, duration_minutes, points, sort_order, is_preview)
select id, 'Prompt tốt khác prompt kém như thế nào', 'Bài preview giúp học viên hiểu cấu trúc prompt thực dụng.', 18, 10, 1, true from module_insert;

insert into public.posts (slug, title, excerpt, content, category, status, published_at) values
  (
    'workflow-ai-cho-mot-ngay-lam-viec',
    'Workflow AI cho một ngày làm việc',
    'Một playbook thực tế để viết, tóm tắt, lập kế hoạch và kiểm chứng bằng AI trong ngày làm việc.',
    'Nội dung bài viết demo cho CMS mini.',
    'AI cho công việc',
    'published',
    now()
  ),
  (
    'rui-ro-du-lieu-khi-dung-ai',
    'Rủi ro dữ liệu khi dùng AI trong team nhỏ',
    'Cách dùng AI thực dụng nhưng không đánh đổi bảo mật, bản quyền và chất lượng đầu ra.',
    'Nội dung bài viết demo về bảo mật dữ liệu.',
    'AI Business',
    'published',
    now()
  ),
  (
    'checklist-truoc-khi-tu-dong-hoa',
    'Checklist trước khi tự động hóa bằng AI',
    'Những câu hỏi cần trả lời trước khi đưa AI vào quy trình dữ liệu, marketing hoặc CSKH.',
    'Nội dung draft cho checklist automation.',
    'AI Automation',
    'draft',
    null
  )
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  content = excluded.content,
  category = excluded.category,
  status = excluded.status,
  published_at = excluded.published_at;
