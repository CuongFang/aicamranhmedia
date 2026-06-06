import type { Member, Order, Post, Product } from './types';

export const products: Product[] = [
  {
    id: 'ai-foundation',
    name: 'AI Foundation cho người đi làm',
    type: 'course',
    level: 'Foundation',
    price: 1490000,
    badge: 'Khóa nền tảng',
    description: 'Học cách dùng AI để viết, tóm tắt, lập kế hoạch, phân tích dữ liệu và kiểm chứng đầu ra.',
    audience: 'Người mới, nhân sự văn phòng, giáo viên, freelancer',
    outcome: 'Có bộ workflow cá nhân để xử lý công việc hằng ngày nhanh hơn.',
    duration: '6 tuần',
    lessons: 28,
    points: 100,
    featured: true,
    includes: ['Prompt framework', 'Checklist kiểm chứng', 'Bài tập theo nghề', 'Dashboard tiến độ']
  },
  {
    id: 'ai-marketing-automation',
    name: 'AI Marketing Automation',
    type: 'course',
    level: 'Pro',
    price: 1990000,
    originalPrice: 2990000,
    badge: 'Best seller',
    description: 'Xây workflow tạo content, insight, ads copy, lịch đăng và báo cáo campaign bằng AI.',
    audience: 'Marketer, creator, chủ shop, agency nhỏ',
    outcome: 'Hoàn thiện một campaign content 30 ngày có dashboard đo lường.',
    duration: '8 tuần',
    lessons: 36,
    points: 140,
    featured: true,
    includes: ['200 prompt marketing', 'Content calendar', 'Google Sheets report', 'Live workshop']
  },
  {
    id: 'ai-automation-sheets-n8n',
    name: 'AI Automation với Sheets & n8n',
    type: 'course',
    level: 'Pro',
    price: 2490000,
    badge: 'Automation',
    description: 'Tự động hóa form, email, CRM mini và báo cáo với AI, Google Sheets, webhook và n8n.',
    audience: 'Operations, sales, marketing ops, founder SME',
    outcome: 'Có 3 automation mẫu để tái sử dụng trong doanh nghiệp nhỏ.',
    duration: '6 tuần',
    lessons: 32,
    points: 130,
    includes: ['n8n starter workflows', 'CRM mini', 'Báo cáo tuần', 'Checklist dữ liệu']
  },
  {
    id: 'business-ai-audit',
    name: 'Audit workflow AI cho doanh nghiệp',
    type: 'service',
    level: 'Business',
    price: 9900000,
    badge: 'Tư vấn',
    description: 'Khảo sát quy trình, xác định điểm tự động hóa và đề xuất roadmap triển khai AI an toàn.',
    audience: 'SME, team marketing/sales/CSKH',
    outcome: 'Nhận roadmap 30 ngày, ma trận ưu tiên và checklist rủi ro dữ liệu.',
    duration: '10 ngày',
    lessons: 6,
    points: 60,
    featured: true,
    includes: ['Workshop khảo sát', 'Bản đồ quy trình', 'Roadmap AI', 'Báo cáo rủi ro']
  },
  {
    id: 'ai-agent-cskh',
    name: 'Setup AI Agent chăm sóc khách hàng',
    type: 'service',
    level: 'Business',
    price: 15900000,
    badge: 'AI Agent',
    description: 'Thiết kế chatbot/agent trả lời FAQ, lấy tri thức sản phẩm, tạo ticket và báo cáo hiệu suất.',
    audience: 'Shop online, trung tâm đào tạo, dịch vụ địa phương',
    outcome: 'Có bản demo AI agent hoạt động với kịch bản CSKH thực tế.',
    duration: '14 ngày',
    lessons: 8,
    points: 80,
    includes: ['Knowledge base', 'Kịch bản hội thoại', 'Ticket flow', 'Báo cáo hiệu suất']
  },
  {
    id: 'prompt-pack-200',
    name: 'Prompt Pack 200 mẫu theo nghề',
    type: 'template',
    level: 'Starter',
    price: 490000,
    badge: 'Digital',
    description: 'Prompt cho marketing, sales, HR, giáo viên, chủ shop và freelancer kèm hướng dẫn chỉnh prompt.',
    audience: 'Người muốn áp dụng ngay không cần học dài',
    outcome: 'Có thư viện prompt để dùng cho việc thật trong tuần đầu.',
    duration: 'Trọn đời',
    lessons: 12,
    points: 50,
    includes: ['200 prompt', 'Template Notion', 'Checklist chỉnh prompt', 'Update 30 ngày']
  },
  {
    id: 'ai-toolkit-account',
    name: 'Gói tài khoản AI Toolkit',
    type: 'account',
    level: 'Starter',
    price: 890000,
    badge: 'License',
    description: 'Hỗ trợ thiết lập tài khoản, hướng dẫn dùng công cụ AI phổ biến và checklist bảo mật.',
    audience: 'Người mới muốn được setup nhanh',
    outcome: 'Tài khoản và bộ công cụ AI cá nhân sẵn sàng sử dụng.',
    duration: '30 ngày',
    lessons: 4,
    points: 40,
    includes: ['Setup tài khoản', 'Hướng dẫn tool', 'Checklist bảo mật', 'Support 7 ngày']
  }
];

export const posts: Post[] = [
  {
    id: 'workflow-ai-cho-mot-ngay-lam-viec',
    title: 'Workflow AI cho một ngày làm việc',
    status: 'published',
    category: 'AI cho công việc',
    excerpt: 'Một playbook thực tế để viết, tóm tắt, lập kế hoạch và kiểm chứng bằng AI trong ngày làm việc.',
    author: 'Cam Ranh AI',
    publishedAt: '2026-06-06'
  },
  {
    id: 'checklist-truoc-khi-tu-dong-hoa',
    title: 'Checklist trước khi tự động hóa bằng AI',
    status: 'draft',
    category: 'AI Automation',
    excerpt: 'Những câu hỏi cần trả lời trước khi đưa AI vào quy trình dữ liệu, marketing hoặc CSKH.',
    author: 'Admin',
    publishedAt: '2026-06-10'
  },
  {
    id: 'rui-ro-du-lieu-khi-dung-ai',
    title: 'Rủi ro dữ liệu khi dùng AI trong team nhỏ',
    status: 'published',
    category: 'AI Business',
    excerpt: 'Cách dùng AI thực dụng nhưng không đánh đổi bảo mật, bản quyền và chất lượng đầu ra.',
    author: 'Cam Ranh AI',
    publishedAt: '2026-06-12'
  }
];

export const members: Member[] = [
  {
    id: 'mem-001',
    name: 'Minh Anh',
    email: 'minhanh@example.com',
    level: 'Pro',
    points: 240,
    courses: ['ai-foundation', 'ai-marketing-automation']
  },
  {
    id: 'mem-002',
    name: 'Quốc Huy',
    email: 'huyfounder@example.com',
    level: 'Business',
    points: 420,
    courses: ['business-ai-audit', 'ai-agent-cskh']
  },
  {
    id: 'mem-003',
    name: 'Thu Hà',
    email: 'thuha@example.com',
    level: 'Foundation',
    points: 90,
    courses: ['ai-foundation']
  }
];

export const orders: Order[] = [
  {
    id: 'ORD-240601',
    customerName: 'Minh Anh',
    email: 'minhanh@example.com',
    total: 3480000,
    items: products.filter((product) => ['ai-foundation', 'ai-marketing-automation'].includes(product.id)),
    status: 'paid'
  },
  {
    id: 'ORD-240602',
    customerName: 'Quốc Huy',
    email: 'huyfounder@example.com',
    total: 9900000,
    items: products.filter((product) => product.id === 'business-ai-audit'),
    status: 'paid'
  }
];
