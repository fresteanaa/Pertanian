import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { productsApi } from '../services/api';
import {
  INITIAL_PRODUCTS,
  ARTICLES,
  formatSoldValue,
  normalizeCategory,
} from '../data/productsData';
import './BuyerDashboardPage.css';

const DEFAULT_ORDERS = [
  {
    id: 'ORD-201',
    productName: 'Tomat Merah Segar',
    quantityKg: 2,
    totalPrice: 'Rp24.000',
    status: 'Dalam Pengiriman',
    address: 'Jl. Merdeka No. 12, Bandung',
    img: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=200&q=80',
  },
];

export default function BuyerDashboardPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') || '');
  const [activeSearch, setActiveSearch] = useState(() => searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(() => searchParams.get('kategori') || null);
  const [showAllMarket, setShowAllMarket] = useState(
    () => location.pathname === '/pasar' || location.pathname === '/pencarian'
  );

  // Modals & menus
  const [showOrdersModal, setShowOrdersModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);

  // Sinkronkan state ketika URL berubah (misal dari /pasar, /pencarian, atau /pembeli?search=...)
  useEffect(() => {
    const q = searchParams.get('search') || '';
    const cat = searchParams.get('kategori') || null;
    const openOrders = searchParams.get('orders') === 'open';
    setSearchQuery(q);
    setActiveSearch(q);
    setSelectedCategory(cat);
    setShowAllMarket(
      (location.pathname === '/pasar' || location.pathname === '/pencarian') && !q && !cat
    );
    if (openOrders) {
      setShowOrdersModal(true);
    }
  }, [location.pathname, searchParams]);

  const [buyerOrders, setBuyerOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('pehtani_buyer_orders');
      return saved ? JSON.parse(saved) : DEFAULT_ORDERS;
    } catch {
      return DEFAULT_ORDERS;
    }
  });

  // Muat produk dari Backend (fallback ke INITIAL_PRODUCTS bila offline)
  useEffect(() => {
    async function loadProducts() {
      const apiData = await productsApi.getAll();
      if (Array.isArray(apiData) && apiData.length > 0) {
        const normalized = apiData.map((item) => ({
          ...item,
          category: normalizeCategory(item.category),
          sold: formatSoldValue(item.sold),
          description: item.description || `${item.name} segar langsung dari petani ${item.location}.`,
        }));
        // Gabungkan produk backend + produk lokal unik agar katalog tetap lengkap
        const existingNames = new Set(normalized.map((p) => p.name.toLowerCase()));
        const extras = INITIAL_PRODUCTS.filter((p) => !existingNames.has(p.name.toLowerCase()));
        setProducts([...normalized, ...extras]);
      }
    }
    loadProducts();
  }, []);

  // Ambil nama user jika tersimpan, fallback ke 'ramayuda'
  const savedUser = useMemo(() => {
    try {
      const u = localStorage.getItem('user');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  }, []);
  const userName = savedUser?.name || 'ramayuda';

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setActiveSearch(trimmed);
    if (trimmed) {
      setShowAllMarket(false);
      const nextParams = new URLSearchParams();
      nextParams.set('search', trimmed);
      if (selectedCategory) nextParams.set('kategori', selectedCategory);
      navigate(`/pencarian?${nextParams.toString()}`);
    } else if (selectedCategory) {
      navigate(`/pencarian?kategori=${encodeURIComponent(selectedCategory)}`);
    } else {
      navigate('/pasar');
    }
  };

  const handleSelectCategory = (cat) => {
    setShowAllMarket(false);
    const nextCat = selectedCategory === cat ? null : cat;
    setSelectedCategory(nextCat);
    const nextParams = new URLSearchParams();
    if (activeSearch) nextParams.set('search', activeSearch);
    if (nextCat) nextParams.set('kategori', nextCat);
    const qs = nextParams.toString();
    if (qs) {
      navigate(`/pencarian?${qs}`);
    } else {
      navigate('/pembeli');
    }
  };

  const handleOpenMarket = (e) => {
    e.preventDefault();
    setActiveSearch('');
    setSearchQuery('');
    setSelectedCategory(null);
    setShowAllMarket(true);
    navigate('/pasar');
  };

  const clearSearch = () => {
    setSearchQuery('');
    setActiveSearch('');
    setSelectedCategory(null);
    setShowAllMarket(false);
    if (location.pathname === '/pasar' || location.pathname === '/pencarian') {
      navigate('/pembeli');
    } else {
      setSearchParams({});
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/masuk');
  };

  const goToProductDetail = (product) => {
    navigate(`/produk/${product.id}`);
  };

  // Filter produk berdasarkan kata kunci pencarian (per kata) atau kategori
  const filteredProducts = useMemo(() => {
    if (!activeSearch && !selectedCategory && !showAllMarket) return [];

    const searchTerms = activeSearch
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    return products.filter((p) => {
      const searchable = `${p.name} ${p.location} ${p.category}`.toLowerCase();
      const matchSearch = searchTerms.length > 0
        ? searchTerms.every((term) => searchable.includes(term))
        : true;
      const matchCategory = selectedCategory
        ? normalizeCategory(p.category).toLowerCase() === selectedCategory.toLowerCase()
        : true;
      return matchSearch && matchCategory;
    });
  }, [products, activeSearch, selectedCategory, showAllMarket]);

  const isSearching = Boolean(activeSearch) || Boolean(selectedCategory) || showAllMarket;

  // Data sayuran & buah untuk tampilan beranda normal
  const vegetables = products.filter((p) => normalizeCategory(p.category) === 'Sayuran').slice(0, 4);
  const fruits = products.filter((p) => normalizeCategory(p.category) === 'Buah-Buahan').slice(0, 4);

  return (
    <div className="buyer-dashboard">
      {/* ─── Top Navbar ─── */}
      <header className="buyer-top-navbar">
        <div className="container buyer-navbar-inner">
          {/* Logo */}
          <Link to="/pembeli" className="buyer-logo" onClick={clearSearch}>
            <span className="logo-peh">peh</span>
            <span className="logo-tani">tani</span>
          </Link>

          {/* Search Bar */}
          <form className="buyer-search-bar" onSubmit={handleSearchSubmit}>
            <input
              type="text"
              placeholder="pencarian..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="buyer-search-input"
            />
            <button type="submit" className="buyer-search-btn" aria-label="Cari Produk">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </button>
          </form>

          {/* User Profile */}
          <div className="buyer-profile-wrap">
            <button
              type="button"
              className="buyer-profile-chip"
              onClick={() => setShowProfileMenu((prev) => !prev)}
            >
              <span className="buyer-username">{userName}</span>
              <div className="buyer-avatar-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </div>
            </button>

            {showProfileMenu && (
              <div className="profile-dropdown">
                <div className="profile-dropdown-info">
                  <strong>{userName}</strong>
                  <span>Akun Pembeli</span>
                </div>
                <button
                  type="button"
                  className="profile-dropdown-item"
                  onClick={() => {
                    setShowProfileMenu(false);
                    navigate('/profil');
                  }}
                >
                  Profil Saya
                </button>
                <button
                  type="button"
                  className="profile-dropdown-item"
                  onClick={() => {
                    setShowProfileMenu(false);
                    setShowOrdersModal(true);
                  }}
                >
                  Pesanan Saya ({buyerOrders.length})
                </button>
                <button
                  type="button"
                  className="profile-dropdown-item text-danger"
                  onClick={handleLogout}
                >
                  Keluar Akun
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ─── Sub-Navbar Bar (Floating Card) ─── */}
      <div className="buyer-subnav-bar">
        <div className="container">
          <div className="buyer-subnav-inner">
            <button
              type="button"
              className="btn-pesanan-saya"
              onClick={() => setShowOrdersModal(true)}
            >
              Pesanan Saya
            </button>

            <nav className="buyer-nav-menu">
              <Link
                to="/pembeli"
                className={`buyer-nav-link ${!isSearching ? 'active' : ''}`}
                onClick={clearSearch}
              >
                Beranda
              </Link>
              <a
                href="#pasar"
                className={`buyer-nav-link ${showAllMarket || selectedCategory ? 'active' : ''}`}
                onClick={handleOpenMarket}
              >
                Pasar
              </a>
              <Link to="/tentang" className="buyer-nav-link">
                Tentang
              </Link>
              <Link to="/pelaporan" className="buyer-nav-link">
                Pelaporan
              </Link>
            </nav>
          </div>
        </div>
      </div>

      {/* ─── Main Content ─── */}
      <main className="buyer-main-area">
        <div className="container">
          {/* Kondisi 1: TAMPILAN PENCARIAN DITEMUKAN / KATALOG PASAR (Screen 2) */}
          {isSearching ? (
            <div className="search-results-layout">
              {/* Sidebar Kategori */}
              <aside className="buyer-sidebar">
                <CategoryList
                  selectedCategory={selectedCategory}
                  onSelect={handleSelectCategory}
                  variant="sidebar"
                />
              </aside>

              {/* Area Hasil Pencarian */}
              <section className="search-results-content">
                <div className="search-header-row">
                  <h1 className="search-title">
                    {activeSearch
                      ? filteredProducts.length > 0
                        ? 'Pencarian Ditemukan'
                        : 'Pencarian Tidak Ditemukan'
                      : selectedCategory
                        ? `Kategori: ${selectedCategory}`
                        : 'Pasar Hasil Pertanian'}
                  </h1>
                  {(selectedCategory || showAllMarket) && !activeSearch && (
                    <button type="button" className="btn-reset-search" onClick={clearSearch}>
                      &times; Kembali ke Beranda
                    </button>
                  )}
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="empty-search-state">
                    <p>Tidak ada produk yang cocok dengan "<strong>{activeSearch || selectedCategory}</strong>".</p>
                    <button type="button" className="btn-back-home" onClick={clearSearch}>
                      Kembali ke Semua Produk
                    </button>
                  </div>
                ) : (
                  <div className="product-grid search-grid">
                    {filteredProducts.map((p) => (
                      <ProductCard key={p.id} product={p} onClick={() => goToProductDetail(p)} />
                    ))}
                  </div>
                )}
              </section>
            </div>
          ) : (
            /* Kondisi 2: TAMPILAN BERANDA UTAMA PEMBELI (Screen 1) */
            <>
              {/* ─── Hero Section with Sidebar Categories ─── */}
              <div className="buyer-hero-grid">
                {/* Left: Sidebar Categories Card */}
                <CategoryList
                  selectedCategory={selectedCategory}
                  onSelect={handleSelectCategory}
                  variant="card"
                />

                {/* Center: Hero Main Banner */}
                <div className="hero-main-banner">
                  <img
                    src="https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1200&q=80"
                    alt="Aneka Sayuran Segar"
                    className="hero-banner-img"
                  />
                  <div className="hero-banner-overlay">
                    <p className="hero-banner-text">
                      Dapatkan sayur-sayuran segar dengan harga spesial! Nikmati harga spesial untuk berbagai pilihan sayur sehat, hanya dalam waktu terbatas.
                    </p>
                    <button
                      type="button"
                      className="btn-temukan"
                      onClick={() => handleSelectCategory('Sayuran')}
                    >
                      Temukan Sekarang
                    </button>
                  </div>
                </div>

                {/* Right: Small Banner Buah Promo */}
                <div className="hero-promo-card">
                  <img
                    src="https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=600&q=80"
                    alt="Buah Buahan Segar"
                    className="promo-card-img"
                  />
                  <div className="promo-card-overlay">
                    <h3 className="promo-title">Buah-Buahan Segar, dengan harga spesial</h3>
                    <button
                      type="button"
                      className="btn-pesan"
                      onClick={() => handleSelectCategory('Buah-Buahan')}
                    >
                      Pasar
                    </button>
                  </div>
                </div>
              </div>

              {/* ─── Step Process Bar ─── */}
              <div className="buyer-steps-bar">
                <div className="step-node">
                  <span className="step-num">1</span>
                  <span className="step-label">Temukan Produk</span>
                </div>
                <div className="step-node">
                  <span className="step-num">2</span>
                  <span className="step-label">Lihat Detail Produk</span>
                </div>
                <div className="step-node">
                  <span className="step-num">3</span>
                  <span className="step-label">Pesan Produk</span>
                </div>
                <div className="step-node">
                  <span className="step-num">4</span>
                  <span className="step-label">Lakukan Pembayaran</span>
                </div>
              </div>

              {/* ─── Section 1: Sayuran Segar ─── */}
              <section className="produce-group-section">
                <div className="produce-group-header">
                  <div>
                    <span className="badge-fresh">Baru Saja Dipanen</span>
                    <h2 className="group-title">Sayuran Segar</h2>
                  </div>
                  <button
                    type="button"
                    className="btn-lainnya"
                    onClick={() => handleSelectCategory('Sayuran')}
                  >
                    Lainnya &rarr;
                  </button>
                </div>

                <div className="product-grid">
                  {vegetables.map((p) => (
                    <ProductCard key={p.id} product={p} onClick={() => goToProductDetail(p)} />
                  ))}
                </div>
              </section>

              {/* ─── Educational Feature Cards ─── */}
              <section className="buyer-articles-section">
                <div className="articles-grid">
                  {ARTICLES.map((art) => (
                    <div key={art.id} className="article-card">
                      <img src={art.img} alt={art.title} className="article-img" />
                      <div className="article-overlay">
                        <h3 className="article-title">{art.title}</h3>
                        <p className="article-desc">{art.desc}</p>
                        <button
                          type="button"
                          className="btn-article-more"
                          onClick={() => setSelectedArticle(art)}
                        >
                          Lihat Lebih Lanjut
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* ─── Section 2: Buah-Buahan Segar ─── */}
              <section className="produce-group-section">
                <div className="produce-group-header">
                  <div>
                    <span className="badge-fresh">Baru Saja Dipanen</span>
                    <h2 className="group-title">Buah-Buahan Segar</h2>
                  </div>
                  <button
                    type="button"
                    className="btn-lainnya"
                    onClick={() => handleSelectCategory('Buah-Buahan')}
                  >
                    Lainnya &rarr;
                  </button>
                </div>

                <div className="product-grid">
                  {fruits.map((p) => (
                    <ProductCard key={p.id} product={p} onClick={() => goToProductDetail(p)} />
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </main>

      {/* ─── Modal Artikel Edukasi ─── */}
      {selectedArticle && (
        <div className="modal-backdrop" onClick={() => setSelectedArticle(null)}>
          <div className="modal-box modal-article" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedArticle.title}</h2>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setSelectedArticle(null)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <img src={selectedArticle.img} alt={selectedArticle.title} className="article-modal-img" />
              <p className="article-modal-text">{selectedArticle.desc}</p>
              <p className="article-modal-text">{selectedArticle.fullText}</p>
            </div>
          </div>
        </div>
      )}

      {/* ─── Modal Pesanan Saya ─── */}
      {showOrdersModal && (
        <div className="modal-backdrop" onClick={() => setShowOrdersModal(false)}>
          <div className="modal-box modal-orders-list" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Pesanan Saya</h2>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setShowOrdersModal(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body orders-scroll-body">
              {buyerOrders.length === 0 ? (
                <p className="empty-orders-text">Belum ada pesanan. Yuk pilih produk segar terlebih dahulu!</p>
              ) : (
                buyerOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="order-item"
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setShowOrdersModal(false);
                      navigate(`/pesanan/${ord.id}`, { state: { order: ord } });
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setShowOrdersModal(false);
                        navigate(`/pesanan/${ord.id}`, { state: { order: ord } });
                      }
                    }}
                  >
                    <img src={ord.img} alt={ord.productName} className="order-img" />
                    <div className="order-info">
                      <h4>{ord.productName} ({ord.quantityKg} Kg)</h4>
                      <p className="order-price">{ord.totalPrice}</p>
                      <p className="order-addr">{ord.address}</p>
                      <span className="order-status badge-success">{ord.status}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── Footer ─── */}
      <footer className="buyer-footer">
        <div className="container buyer-footer-inner">
          <span className="footer-copy">@2024, PEHTANI</span>
          <div className="footer-links">
            <Link to="/kebijakan-privasi">Kebijakan Privasi</Link>
            <Link to="/syarat-ketentuan">Syarat dan Ketentuan</Link>
            <Link to="/bantuan">Bantuan &amp; Kontak</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── Sub-Component: Category Sidebar ─────────────────────────────────────────
function CategoryList({ selectedCategory, onSelect, variant }) {
  const categories = [
    {
      key: 'Sayuran',
      label: 'Sayuran',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#008468" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 20h10" />
          <path d="M10 20c5.5-2.5.8-6.4 3-10" />
          <path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" />
          <path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />
        </svg>
      ),
    },
    {
      key: 'Buah-Buahan',
      label: 'Buah-Buahan',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e86343" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z" />
          <path d="M10 2c1 .5 2 2 2 5" />
        </svg>
      ),
    },
    {
      key: 'Rempah-Rempah',
      label: 'Rempah-Rempah',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="12" rx="7" ry="4" transform="rotate(-35 12 12)" />
          <path d="M7.5 16.5C10 14 14 10 16.5 7.5" />
        </svg>
      ),
    },
  ];

  return (
    <div className={variant === 'sidebar' ? 'category-sidebar-list' : 'category-menu-card'}>
      {categories.map((cat) => (
        <button
          key={cat.key}
          type="button"
          className={`category-item ${selectedCategory === cat.key ? 'active' : ''}`}
          onClick={() => onSelect(cat.key)}
        >
          <span className="cat-icon-text">
            <span className="cat-svg-icon">{cat.icon}</span>
            {cat.label}
          </span>
          <span className="cat-chevron">&rsaquo;</span>
        </button>
      ))}
    </div>
  );
}

// ─── Sub-Component: Product Card (Floating Image Card sesuai Desain) ─────────
function ProductCard({ product, onClick }) {
  return (
    <div
      className="buyer-product-card"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
    >
      <div className="product-img-wrap">
        <img src={product.img} alt={product.name} className="product-thumb" />
      </div>
      <div className="product-info-wrap">
        <h4 className="product-name">{product.name}</h4>
        <span className="product-cat">{product.category}</span>
        <div className="product-price-row">
          <span className="product-price">{product.price}</span>
          <span className="product-unit">{product.unit}</span>
        </div>
        <div className="product-location">{product.location}</div>
        <div className="product-sold">
          Terjual: <strong>{product.sold}</strong>
        </div>
      </div>
    </div>
  );
}

