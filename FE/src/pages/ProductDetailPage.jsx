import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { productsApi } from '../services/api';
import {
  INITIAL_PRODUCTS,
  getProductById,
  getRelatedProducts,
  parsePriceNumber,
  formatSoldValue,
  normalizeCategory,
} from '../data/productsData';
import './BuyerDashboardPage.css';
import './ProductDetailPage.css';

const DEFAULT_ORDERS = [
  {
    id: 'ORD-201',
    productName: 'Tomat Merah Segar',
    quantityKg: 2,
    totalPrice: 'Rp24.000',
    status: 'Dalam Pengiriman',
    address: 'Jl. Merdeka No. 12, Bandung',
    img: 'https://images.unsplash.com/photo-1546094096-0df4bcabd337?auto=format&fit=crop&w=200&q=80',
  },
];

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [products, setProducts] = useState(INITIAL_PRODUCTS);

  useEffect(() => {
    async function loadProducts() {
      const apiData = await productsApi.getAll();
      if (Array.isArray(apiData) && apiData.length > 0) {
        const normalized = apiData.map((item) => ({
          ...item,
          category: normalizeCategory(item.category),
          sold: formatSoldValue(item.sold),
          summary:
            item.summary ||
            item.description ||
            `${item.name} segar langsung dari petani ${item.location}.`,
        }));
        const existingNames = new Set(normalized.map((p) => p.name.toLowerCase()));
        const extras = INITIAL_PRODUCTS.filter((p) => !existingNames.has(p.name.toLowerCase()));
        setProducts([...normalized, ...extras]);
      }
    }
    loadProducts();
  }, []);

  const product = useMemo(() => getProductById(id, products), [id, products]);
  const relatedProducts = useMemo(
    () => getRelatedProducts(product, products, 3),
    [product, products]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('detail');

  // Header & Modals
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showOrdersModal, setShowOrdersModal] = useState(false);

  // Reviews per product (gabungan default + ulasan user di localStorage)
  const [customReviewsMap, setCustomReviewsMap] = useState(() => {
    try {
      const saved = localStorage.getItem('pehtani_product_reviews');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [newRating, setNewRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [newComment, setNewComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const [buyerOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('pehtani_buyer_orders');
      return saved ? JSON.parse(saved) : DEFAULT_ORDERS;
    } catch {
      return DEFAULT_ORDERS;
    }
  });

  // Reset qty & tab ketika pindah ke produk lain
  useEffect(() => {
    setQty(1);
    setActiveTab('detail');
    setNewRating(0);
    setHoverRating(0);
    setNewComment('');
    setReviewError('');
    setReviewSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const savedUser = useMemo(() => {
    try {
      const u = localStorage.getItem('user');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  }, []);
  const userName = savedUser?.name || 'ramayuda';

  const unitPrice = parsePriceNumber(product.price);
  const subtotal = unitPrice * qty;

  const displayedReviews = useMemo(() => {
    const extra = customReviewsMap[product.id] || [];
    return [...extra, ...(product.reviews || [])];
  }, [customReviewsMap, product]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      navigate(`/pembeli?search=${encodeURIComponent(q)}`);
    } else {
      navigate('/pasar');
    }
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/pembeli');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/masuk');
  };

  const handleOpenCheckout = () => {
    try {
      sessionStorage.setItem(
        'pehtani_pending_checkout',
        JSON.stringify({ product, qty })
      );
    } catch {
      // ignore storage errors
    }
    navigate('/pemesanan', { state: { product, qty } });
  };

  const handleAddReview = (e) => {
    e.preventDefault();
    if (newRating < 1) {
      setReviewError('Silakan pilih rating bintang terlebih dahulu.');
      return;
    }
    if (!newComment.trim()) {
      setReviewError('Silakan tulis ulasan Anda terlebih dahulu.');
      return;
    }

    const reviewObj = {
      id: `rev-user-${Date.now()}`,
      rating: newRating,
      comment: newComment.trim(),
      author: userName,
    };

    const updatedMap = {
      ...customReviewsMap,
      [product.id]: [reviewObj, ...(customReviewsMap[product.id] || [])],
    };
    setCustomReviewsMap(updatedMap);
    try {
      localStorage.setItem('pehtani_product_reviews', JSON.stringify(updatedMap));
    } catch {
      // ignore storage errors
    }
    setNewComment('');
    setNewRating(0);
    setHoverRating(0);
    setReviewError('');
    setReviewSuccess('Terima kasih! Ulasan Anda berhasil dikirim.');
  };

  return (
    <div className="product-detail-page">
      {/* ─── Top Navbar ─── */}
      <header className="buyer-top-navbar">
        <div className="container buyer-navbar-inner">
          <Link to="/pembeli" className="buyer-logo">
            <span className="logo-peh">peh</span>
            <span className="logo-tani">tani</span>
          </Link>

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

      {/* ─── Floating Sub-Navbar ─── */}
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
              <Link to="/pembeli" className="buyer-nav-link">
                Beranda
              </Link>
              <Link to="/pasar" className="buyer-nav-link active">
                Pasar
              </Link>
              <Link to="/tentang" className="buyer-nav-link">
                Tentang
              </Link>
              <Link to="/bantuan" className="buyer-nav-link">
                Pelaporan
              </Link>
            </nav>
          </div>
        </div>
      </div>

      {/* ─── Main Content ─── */}
      <main className="detail-main-area">
        <div className="container detail-container">
          {/* Tombol Kembali */}
          <button type="button" className="detail-back-btn" onClick={handleBack}>
            <span className="detail-back-circle">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </span>
            <span>Kembali</span>
          </button>

          {/* 2-Column Product Hero & Description */}
          <div className="detail-grid-top">
            {/* Kolom Kiri: Info Utama + Qty + Tombol Beli + Ulasan */}
            <div className="detail-left-col">
              <span className="detail-category">{product.category}</span>
              <h1 className="detail-title">{product.name}</h1>
              <div className="detail-sold-line">
                Terjual: <strong>{product.sold}</strong>
              </div>

              <div className="detail-price-big">
                {product.price} {product.unit}
              </div>
              <div className="detail-location-line">{product.location}</div>

              <p className="detail-summary-text">{product.summary}</p>

              {/* Qty Stepper & Subtotal */}
              <div className="detail-purchase-row">
                <div className="detail-qty-group">
                  <div className="detail-qty-box">
                    <button
                      type="button"
                      onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                      aria-label="Kurangi jumlah"
                    >
                      &minus;
                    </button>
                    <span className="detail-qty-val">{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty((prev) => prev + 1)}
                      aria-label="Tambah jumlah"
                    >
                      +
                    </button>
                  </div>
                  <span className="detail-qty-unit">/ kg</span>
                </div>

                <div className="detail-subtotal">
                  Subtotal:{' '}
                  <strong>Rp {subtotal.toLocaleString('id-ID')}</strong>
                </div>
              </div>

              <button
                type="button"
                className="btn-detail-buy"
                onClick={handleOpenCheckout}
              >
                Beli
              </button>

              {/* ─── Ulasan Section ─── */}
              <section className="detail-reviews-section">
                <h2 className="reviews-heading">Ulasan</h2>

                {displayedReviews.length === 0 ? (
                  <div className="review-empty-card">
                    Belum ada ulasan untuk produk ini. Jadilah yang pertama memberikan ulasan!
                  </div>
                ) : (
                  <div className="reviews-stack">
                    {displayedReviews.map((rev) => (
                      <div key={rev.id} className="review-card">
                        <div className="review-stars" aria-label={`${rev.rating} dari 5 bintang`}>
                          {'★'.repeat(rev.rating)}
                        </div>
                        <p className="review-text">{rev.comment}</p>
                        <div className="review-author">
                          Ulasan dari: <span>{rev.author}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* ─── Berikan Ulasan dan Rating ─── */}
              <section className="detail-give-review-section">
                <h2 className="give-review-heading">Berikan Ulasan dan Rating</h2>

                <form className="give-review-form" onSubmit={handleAddReview} noValidate>
                  <div
                    className="give-review-stars"
                    role="radiogroup"
                    aria-label="Pilih rating bintang"
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    {[1, 2, 3, 4, 5].map((star) => {
                      const activeStar = star <= (hoverRating || newRating);
                      return (
                        <button
                          key={star}
                          type="button"
                          className={`give-star-btn ${activeStar ? 'active' : ''}`}
                          onMouseEnter={() => setHoverRating(star)}
                          onClick={() => {
                            setNewRating(star);
                            if (reviewError) setReviewError('');
                            if (reviewSuccess) setReviewSuccess('');
                          }}
                          aria-label={`${star} bintang`}
                          aria-pressed={newRating === star}
                        >
                          &#9733;
                        </button>
                      );
                    })}
                  </div>

                  <textarea
                    className="give-review-textarea"
                    rows={4}
                    placeholder="Ulasan..."
                    value={newComment}
                    onChange={(e) => {
                      setNewComment(e.target.value);
                      if (reviewError) setReviewError('');
                      if (reviewSuccess) setReviewSuccess('');
                    }}
                  />

                  {reviewError && <div className="give-review-error">{reviewError}</div>}
                  {reviewSuccess && <div className="give-review-success">{reviewSuccess}</div>}

                  <button type="submit" className="btn-submit-review-full">
                    Kirim Ulasan
                  </button>
                </form>
              </section>
            </div>

            {/* Kolom Kanan: Foto Produk Besar + Tab Detail / Info Penting */}
            <div className="detail-right-col">
              <div className="detail-hero-photo-wrap">
                <img src={product.img} alt={product.name} className="detail-hero-photo" />
              </div>

              <div className="detail-tabs-bar">
                <button
                  type="button"
                  className={`detail-tab-btn ${activeTab === 'detail' ? 'active' : ''}`}
                  onClick={() => setActiveTab('detail')}
                >
                  Detail
                </button>
                <button
                  type="button"
                  className={`detail-tab-btn ${activeTab === 'info' ? 'active' : ''}`}
                  onClick={() => setActiveTab('info')}
                >
                  Info Penting
                </button>
              </div>

              <div className="detail-tab-panel">
                {activeTab === 'detail' ? (
                  <div className="detail-paragraphs">
                    {(product.detailParagraphs || [product.summary]).map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                ) : (
                  <ul className="info-penting-list">
                    {(
                      product.infoPenting || [
                        'Produk dipetik langsung oleh petani mitra saat pesanan masuk.',
                        'Minimal pembelian: 1 Kg.',
                      ]
                    ).map((info, idx) => (
                      <li key={idx}>{info}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {/* ─── Rekomendasi / Produk Terkait ─── */}
          <section className="related-products-section">
            <span className="badge-rekomendasi">Rekomendasi</span>
            <h2 className="related-heading">Produk Terkait</h2>

            <div className="related-grid">
              {relatedProducts.map((rel) => (
                <div
                  key={rel.id}
                  className="buyer-product-card"
                  onClick={() => navigate(`/produk/${rel.id}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && navigate(`/produk/${rel.id}`)}
                >
                  <div className="product-img-wrap">
                    <img src={rel.img} alt={rel.name} className="product-thumb" />
                  </div>
                  <div className="product-info-wrap">
                    <h4 className="product-name">{rel.name}</h4>
                    <span className="product-cat">{rel.category}</span>
                    <div className="product-price-row">
                      <span className="product-price">{rel.price}</span>
                      <span className="product-unit">{rel.unit}</span>
                    </div>
                    <div className="product-location">{rel.location}</div>
                    <div className="product-sold">
                      Terjual: <strong>{rel.sold}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="related-footer-link">
              <Link to={`/pembeli?kategori=${encodeURIComponent(product.category)}`}>
                Lainnya &rarr;
              </Link>
            </div>
          </section>
        </div>
      </main>

      {/* ─── Modal Pesanan Saya ─── */}
      {showOrdersModal && (
        <div className="modal-backdrop" onClick={() => setShowOrdersModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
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
                <p className="empty-orders-text">Belum ada pesanan.</p>
              ) : (
                buyerOrders.map((ord) => (
                  <div key={ord.id} className="order-item">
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
          <span className="footer-copy">@2024, PEHTANI, Ramayuda Mahardika</span>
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
