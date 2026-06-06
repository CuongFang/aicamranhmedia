'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured } from '@/lib/supabase';
import { fetchProducts, fetchPosts } from '@/lib/queries';
import { members as seedMembers, orders as seedOrders, posts as seedPosts, products as seedProducts } from '@/lib/data';
import type { Member, Order, Post, Product, ProductType } from '@/lib/types';

const typeLabels: Record<ProductType, string> = {
  course: 'Khóa học',
  service: 'Dịch vụ',
  account: 'Tài khoản',
  template: 'Template'
};

const formatCurrency = (value: number) => new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0
}).format(value);

export default function Home() {
  const [products, setProducts] = useState<Product[]>(seedProducts);
  const [posts, setPosts] = useState<Post[]>(seedPosts);
  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState<'supabase' | 'demo'>('demo');

  const [filter, setFilter] = useState<ProductType | 'all'>('all');
  const [cart, setCart] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>(seedOrders);
  const [members, setMembers] = useState<Member[]>(seedMembers);
  const [activeMemberEmail, setActiveMemberEmail] = useState('minhanh@example.com');
  const [adminTab, setAdminTab] = useState<'products' | 'posts' | 'members' | 'orders'>('products');
  const [postTitle, setPostTitle] = useState('');

  // Fetch data from Supabase on mount
  const loadData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const [supaProducts, supaPosts] = await Promise.all([
        fetchProducts(),
        fetchPosts(),
      ]);

      // Check if we got real Supabase data (not fallback)
      const gotProducts = supaProducts.length > 0 && supaProducts[0].id !== seedProducts[0].id;
      const isFromSupabase = gotProducts || supaProducts.length !== seedProducts.length;

      setProducts(supaProducts);
      setPosts(supaPosts);
      setDataSource(isFromSupabase ? 'supabase' : 'demo');
    } catch {
      // Keep fallback data
      setDataSource('demo');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredProducts = filter === 'all' ? products : products.filter((product) => product.type === filter);
  const featuredProducts = products.filter((product) => product.featured);
  const cartTotal = cart.reduce((sum, product) => sum + product.price, 0);
  const revenue = orders.reduce((sum, order) => sum + order.total, 0);
  const activeMember = members.find((member) => member.email === activeMemberEmail) || members[0];
  const memberProducts = products.filter((product) => activeMember.courses.includes(product.id));

  const stats = useMemo(() => ({
    products: products.length,
    posts: posts.length,
    members: members.length,
    orders: orders.length
  }), [products.length, posts.length, members.length, orders.length]);

  function addToCart(product: Product) {
    setCart((current) => [...current, product]);
  }

  function checkout() {
    if (!cart.length) return;
    const email = activeMember.email;
    const order: Order = {
      id: `ORD-${String(240700 + orders.length + 1)}`,
      customerName: activeMember.name,
      email,
      total: cartTotal,
      items: cart,
      status: 'paid'
    };
    setOrders((current) => [order, ...current]);
    setMembers((current) => current.map((member) => member.email === email
      ? {
          ...member,
          points: member.points + cart.reduce((sum, item) => sum + item.points, 0),
          courses: Array.from(new Set([...member.courses, ...cart.map((item) => item.id)]))
        }
      : member));
    setCart([]);
  }

  function publishPost() {
    if (!postTitle.trim()) return;
    setPosts((current) => [{
      id: postTitle.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      title: postTitle.trim(),
      status: 'draft',
      category: 'AI Thực Dụng',
      excerpt: 'Bài viết mới từ CMS mini. Có thể kết nối Supabase để lưu nội dung thật.',
      author: 'Admin',
      publishedAt: new Date().toISOString().slice(0, 10)
    }, ...current]);
    setPostTitle('');
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Cam Ranh AI">
          <span className="brand-mark">CR</span>
          <span><strong>Cam Ranh AI</strong><small>Academy PWA + CMS</small></span>
        </a>
        <nav className="main-nav" aria-label="Điều hướng chính">
          <a href="#courses">Khóa học</a>
          <a href="#services">Dịch vụ</a>
          <a href="#student">Học viên</a>
          <a href="#cms">Admin CMS</a>
        </nav>
        <div className="topbar-actions">
          <span className="status-pill">
            {loading
              ? '⏳ Đang tải...'
              : dataSource === 'supabase'
                ? '✅ Supabase connected'
                : isSupabaseConfigured
                  ? '⚡ Demo data (RLS)'
                  : '📦 Demo data'}
          </span>
          <a className="ghost-button" href="#cart">Giỏ hàng {cart.length}</a>
        </div>
      </header>

      <section className="hero-section" id="home">
        <div className="hero-copy">
          <p className="eyebrow">AI Thực Dụng · PWA ready · Supabase ready</p>
          <h1>Website bán khóa học AI, dịch vụ triển khai AI và quản trị học viên như một app.</h1>
          <p className="hero-text">Học viên mua khóa học, nhận tài nguyên, theo dõi tiến độ. Admin quản lý khóa học, bài viết, thành viên, đơn hàng và cấp độ học viên trong một CMS mini.</p>
          <div className="hero-actions">
            <a className="primary-button" href="#courses">Xem khóa học</a>
            <a className="secondary-button" href="#cms">Mở admin CMS</a>
          </div>
          <div className="hero-metrics">
            <article><strong>{formatCurrency(revenue)}</strong><span>Doanh thu demo</span></article>
            <article><strong>{stats.members}</strong><span>Học viên</span></article>
            <article><strong>{stats.posts}</strong><span>Bài CMS</span></article>
          </div>
        </div>
        <div className="app-preview-card">
          <div className="phone-frame">
            <div className="phone-head"><span />Cam Ranh AI App</div>
            <div className="phone-content">
              <strong>{activeMember.name}</strong>
              <p>{activeMember.level} · {activeMember.points} điểm</p>
              {memberProducts.slice(0, 3).map((product) => (
                <div className="mini-course" key={product.id}>
                  <span>{typeLabels[product.type]}</span>
                  <strong>{product.name}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="problem-section">
        <div className="section-heading centered">
          <p className="eyebrow">Định vị rõ ràng</p>
          <h2>Không bán "AI thay thế tất cả". Bán workflow AI áp dụng được vào việc thật.</h2>
        </div>
        <div className="problem-grid">
          {['Có quá nhiều tool nhưng không biết chọn gì', 'Học prompt rời rạc, không thành quy trình', 'Doanh nghiệp muốn tự động hóa nhưng sợ rủi ro dữ liệu', 'Người học cần dashboard để quản lý khóa đã mua'].map((item) => <article key={item}>{item}</article>)}
        </div>
      </section>

      <section className="section" id="courses">
        <div className="section-heading">
          <div><p className="eyebrow">Marketplace</p><h2>Khóa học, dịch vụ và tài nguyên AI</h2></div>
          <div className="filter-bar">
            {(['all', 'course', 'service', 'template', 'account'] as const).map((item) => (
              <button className={filter === item ? 'active' : ''} key={item} onClick={() => setFilter(item)}>{item === 'all' ? 'Tất cả' : typeLabels[item]}</button>
            ))}
          </div>
        </div>
        <div className="catalog-grid">
          {loading
            ? <p className="muted">Đang tải sản phẩm...</p>
            : filteredProducts.map((product) => <ProductCard key={product.id} product={product} onAdd={addToCart} />)}
        </div>
      </section>

      <section className="section" id="services">
        <div className="section-heading centered">
          <p className="eyebrow">Dịch vụ AI</p>
          <h2>Gói triển khai cho SME, team marketing, sales và CSKH</h2>
        </div>
        <div className="service-grid">
          {featuredProducts.map((product) => (
            <article className="service-card" key={product.id}>
              <span>{product.badge}</span><h3>{product.name}</h3><p>{product.outcome}</p>
              <ul>{product.includes.slice(0, 3).map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>

      <section className="section split-section" id="cart">
        <div>
          <p className="eyebrow">Thanh toán demo</p>
          <h2>Giỏ hàng dễ mua, sẵn sàng thay bằng PayOS/VNPay.</h2>
          <p className="muted">Hiện đang dùng state demo. Khi kết nối Supabase, đơn hàng sẽ lưu vào bảng orders và kích hoạt enrollment cho học viên.</p>
        </div>
        <div className="cart-panel">
          {cart.length ? cart.map((item, index) => <div className="cart-line" key={`${item.id}-${index}`}><span>{item.name}</span><strong>{formatCurrency(item.price)}</strong></div>) : <p className="muted">Giỏ hàng đang trống.</p>}
          <div className="cart-total"><span>Tổng</span><strong>{formatCurrency(cartTotal)}</strong></div>
          <button className="primary-button full-button" onClick={checkout} disabled={!cart.length}>Xác nhận thanh toán demo</button>
        </div>
      </section>

      <section className="section" id="student">
        <div className="section-heading">
          <div><p className="eyebrow">Student portal</p><h2>Học viên đăng nhập và quản lý khóa đã mua</h2></div>
          <select className="select-input" value={activeMemberEmail} onChange={(event) => setActiveMemberEmail(event.target.value)}>
            {members.map((member) => <option key={member.id} value={member.email}>{member.name}</option>)}
          </select>
        </div>
        <div className="student-layout">
          <aside className="student-profile"><strong>{activeMember.name}</strong><span>{activeMember.email}</span><div className="level-badge">{activeMember.level}</div><p>{activeMember.points} điểm tích lũy</p></aside>
          <div className="purchase-grid">{memberProducts.map((product) => <CourseProgress key={product.id} product={product} />)}</div>
        </div>
      </section>

      <section className="section" id="cms">
        <div className="section-heading">
          <div><p className="eyebrow">Admin CMS mini</p><h2>Quản trị nội dung, thành viên, cấp độ khóa học và đơn hàng</h2></div>
          <span className="status-pill">
            {dataSource === 'supabase' ? '✅ Supabase live' : 'Supabase schema ready'}
          </span>
        </div>
        <div className="admin-dashboard">
          <div className="stat-grid">
            <article><span>Sản phẩm</span><strong>{stats.products}</strong></article>
            <article><span>Bài viết</span><strong>{stats.posts}</strong></article>
            <article><span>Thành viên</span><strong>{stats.members}</strong></article>
            <article><span>Đơn hàng</span><strong>{stats.orders}</strong></article>
          </div>
          <div className="admin-tabs">
            {(['products', 'posts', 'members', 'orders'] as const).map((tab) => <button className={adminTab === tab ? 'active' : ''} key={tab} onClick={() => setAdminTab(tab)}>{tab}</button>)}
          </div>
          <div className="admin-panel">
            {adminTab === 'products' && <AdminProducts products={products} />}
            {adminTab === 'posts' && <AdminPosts posts={posts} postTitle={postTitle} setPostTitle={setPostTitle} publishPost={publishPost} />}
            {adminTab === 'members' && <AdminMembers members={members} />}
            {adminTab === 'orders' && <AdminOrders orders={orders} />}
          </div>
        </div>
      </section>
    </main>
  );
}

function ProductCard({ product, onAdd }: { product: Product; onAdd: (product: Product) => void }) {
  return <article className="product-card">
    <div className="card-top"><span className="type-pill">{typeLabels[product.type]}</span><span className="tag">{product.badge}</span></div>
    <h3>{product.name}</h3><p>{product.description}</p>
    <div className="product-meta"><span>{product.level}</span><span>{product.duration}</span><span>{product.lessons} bài</span></div>
    <div className="outcome-box"><strong>Kết quả:</strong> {product.outcome}</div>
    <ul className="include-list">{product.includes.slice(0, 3).map((item) => <li key={item}>{item}</li>)}</ul>
    <div className="price-row"><div>{product.originalPrice && <small>{formatCurrency(product.originalPrice)}</small>}<strong>{formatCurrency(product.price)}</strong></div><button className="primary-button" onClick={() => onAdd(product)}>Thêm vào giỏ</button></div>
  </article>;
}

function CourseProgress({ product }: { product: Product }) {
  const progress = product.type === 'course' ? 45 : 100;
  return <article className="purchase-card"><span>{typeLabels[product.type]} · {product.level}</span><strong>{product.name}</strong><div className="student-progress"><span style={{ width: `${progress}%` }} /></div><div className="student-score"><span>{progress}% hoàn thành</span><span>{product.points} điểm</span></div><button className="small-button full-button">Tiếp tục học</button></article>;
}

function AdminProducts({ products }: { products: Product[] }) {
  return <div className="table-wrap"><table><thead><tr><th>Tên</th><th>Loại</th><th>Cấp độ</th><th>Giá</th></tr></thead><tbody>{products.map((product) => <tr key={product.id}><td>{product.name}</td><td>{typeLabels[product.type]}</td><td>{product.level}</td><td>{formatCurrency(product.price)}</td></tr>)}</tbody></table></div>;
}

function AdminPosts({ posts, postTitle, setPostTitle, publishPost }: { posts: Post[]; postTitle: string; setPostTitle: (value: string) => void; publishPost: () => void }) {
  return <div className="cms-stack"><div className="cms-form"><input value={postTitle} onChange={(event) => setPostTitle(event.target.value)} placeholder="Tiêu đề bài viết mới" /><button className="primary-button" onClick={publishPost}>Tạo draft</button></div><div className="table-wrap"><table><thead><tr><th>Tiêu đề</th><th>Danh mục</th><th>Trạng thái</th></tr></thead><tbody>{posts.map((post) => <tr key={post.id}><td>{post.title}</td><td>{post.category}</td><td>{post.status}</td></tr>)}</tbody></table></div></div>;
}

function AdminMembers({ members }: { members: Member[] }) {
  return <div className="table-wrap"><table><thead><tr><th>Học viên</th><th>Email</th><th>Cấp độ</th><th>Điểm</th></tr></thead><tbody>{members.map((member) => <tr key={member.id}><td>{member.name}</td><td>{member.email}</td><td>{member.level}</td><td>{member.points}</td></tr>)}</tbody></table></div>;
}

function AdminOrders({ orders }: { orders: Order[] }) {
  return <div className="table-wrap"><table><thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Sản phẩm</th><th>Tổng</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td>{order.id}</td><td>{order.customerName}</td><td>{order.items.map((item) => item.name).join(', ')}</td><td>{formatCurrency(order.total)}</td></tr>)}</tbody></table></div>;
}
