import React, { useState, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './BuyerDashboardPage.css';
import './BuyerReportsPage.css';

const SAMPLE_EVIDENCE_IMG =
  'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80';

const DEFAULT_REPORTS = [
  {
    id: 'REP-001',
    date: '1 November 2024',
    title: 'Pembayaran Gagal',
    description:
      'Sudah mencoba pembayaran melalui transfer bank, tetapi status tetap tertunda meskipun dana sudah terpotong. Mohon bantuan untuk pengecekan.',
    reporter: 'ramayuda',
    status: 'Menunggu Tindak Lanjut',
    response: '',
    note: '',
    evidenceImages: [SAMPLE_EVIDENCE_IMG, SAMPLE_EVIDENCE_IMG, SAMPLE_EVIDENCE_IMG],
  },
  {
    id: 'REP-002',
    date: '12 Oktober 2024',
    title: 'Kesalahan Harga',
    description:
      'Harga tomat berubah menjadi sangat mahal saat akan checkout. Harga di halaman produk berbeda dengan harga di keranjang.',
    reporter: 'ramayuda',
    status: 'Selesai',
    response: 'Tim kami telah memperbaiki sinkronisasi harga pada halaman checkout.',
    note: 'Silakan refresh halaman sebelum memesan ulang.',
    evidenceImages: [SAMPLE_EVIDENCE_IMG],
  },
  {
    id: 'REP-003',
    date: '10 Oktober 2024',
    title: 'Kesalahan Estimasi Waktu',
    description:
      'Estimasi waktu pengiriman yang tertera adalah 2 hari, namun ternyata memakan waktu lebih dari 5 hari.',
    reporter: 'ramayuda',
    status: 'Selesai',
    response: 'Estimasi pengiriman sudah kami perbarui bersama mitra kurir.',
    note: '',
    evidenceImages: [SAMPLE_EVIDENCE_IMG],
  },
];

const DEFAULT_ORDERS = [
  {
    id: 'ORD-201',
    productName: 'Tomat Merah Segar',
    quantityKg: 2,
    totalPrice: 'Rp24.000',
    status: 'Dalam Pengiriman',
    address: 'Jl. Merdeka No. 12, Bandung',
    img: SAMPLE_EVIDENCE_IMG,
  },
];

export default function BuyerReportsPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showOrdersModal, setShowOrdersModal] = useState(false);
  const [showNewReportModal, setShowNewReportModal] = useState(false);

  const [reports, setReports] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('pehtani_admin_reports') || '[]');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {
      // ignore storage errors
    }
    return DEFAULT_REPORTS;
  });

  const [buyerOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('pehtani_buyer_orders');
      return saved ? JSON.parse(saved) : DEFAULT_ORDERS;
    } catch {
      return DEFAULT_ORDERS;
    }
  });

  const [newReport, setNewReport] = useState({
    title: '',
    description: '',
    evidenceImages: [],
  });
  const [formError, setFormError] = useState('');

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
    const q = searchQuery.trim();
    if (q) {
      navigate(`/pencarian?search=${encodeURIComponent(q)}`);
    } else {
      navigate('/pasar');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/masuk');
  };

  const handlePickEvidence = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 3);
    if (files.length === 0) return;

    Promise.all(
      files.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
            reader.readAsDataURL(file);
          })
      )
    ).then((urls) => {
      setNewReport((prev) => ({
        ...prev,
        evidenceImages: urls.filter(Boolean),
      }));
    });
  };

  const handleCreateReport = (e) => {
    e.preventDefault();
    if (!newReport.title.trim() || !newReport.description.trim()) {
      setFormError('Judul dan deskripsi laporan wajib diisi.');
      return;
    }

    const today = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const created = {
      id: `REP-${Date.now().toString().slice(-4)}`,
      date: today,
      title: newReport.title.trim(),
      description: newReport.description.trim(),
      reporter: userName,
      status: 'Menunggu Tindak Lanjut',
      response: '',
      note: '',
      evidenceImages:
        newReport.evidenceImages.length > 0
          ? newReport.evidenceImages
          : [SAMPLE_EVIDENCE_IMG],
    };

    const updated = [created, ...reports];
    setReports(updated);
    try {
      localStorage.setItem('pehtani_admin_reports', JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }

    setNewReport({ title: '', description: '', evidenceImages: [] });
    setFormError('');
    setShowNewReportModal(false);
  };

  return (
    <div className="buyer-reports-page">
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
              <Link to="/pasar" className="buyer-nav-link">
                Pasar
              </Link>
              <Link to="/tentang" className="buyer-nav-link">
                Tentang
              </Link>
              <Link to="/pelaporan" className="buyer-nav-link active">
                Pelaporan
              </Link>
            </nav>
          </div>
        </div>
      </div>

      {/* ─── Main Content ─── */}
      <main className="br-main">
        <div className="container">
          <div className="br-header-row">
            <h1 className="br-title">Daftar Pelaporan</h1>
            <button
              type="button"
              className="btn-br-create"
              onClick={() => setShowNewReportModal(true)}
            >
              Buat Pelaporan Baru
            </button>
          </div>

          {reports.length === 0 ? (
            <div className="br-empty-state">
              Belum ada pelaporan yang dikirim.
            </div>
          ) : (
            <div className="br-cards-grid">
              {reports.map((report) => {
                const isDone = report.status === 'Selesai';
                return (
                  <article
                    key={report.id}
                    className="br-card"
                    onClick={() =>
                      navigate(`/pelaporan/${report.id}`, { state: { report } })
                    }
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        navigate(`/pelaporan/${report.id}`, { state: { report } });
                      }
                    }}
                  >
                    <div className="br-card-date">{report.date}</div>
                    <h2 className="br-card-title">{report.title}</h2>
                    <p className="br-card-desc">{report.description}</p>
                    <span
                      className={`br-status-pill ${isDone ? 'status-done' : 'status-pending'}`}
                    >
                      {report.status}
                    </span>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* ─── Modal Buat Pelaporan Baru ─── */}
      {showNewReportModal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowNewReportModal(false)}
        >
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Buat Pelaporan Baru</h2>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setShowNewReportModal(false)}
              >
                &times;
              </button>
            </div>

            <form className="br-modal-form" onSubmit={handleCreateReport} noValidate>
              {formError && <div className="br-form-error">{formError}</div>}

              <div className="br-form-field">
                <label htmlFor="br-title">Judul Pelaporan</label>
                <input
                  id="br-title"
                  type="text"
                  placeholder="Contoh: Pembayaran Gagal"
                  value={newReport.title}
                  onChange={(e) => {
                    setNewReport((prev) => ({ ...prev, title: e.target.value }));
                    if (formError) setFormError('');
                  }}
                />
              </div>

              <div className="br-form-field">
                <label htmlFor="br-desc">Deskripsi Laporan</label>
                <textarea
                  id="br-desc"
                  rows={4}
                  placeholder="Jelaskan kendala yang Anda alami..."
                  value={newReport.description}
                  onChange={(e) => {
                    setNewReport((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }));
                    if (formError) setFormError('');
                  }}
                />
              </div>

              <div className="br-form-field">
                <label>Bukti Pelaporan (opsional, maks. 3 gambar)</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePickEvidence}
                />
                {newReport.evidenceImages.length > 0 && (
                  <div className="br-upload-preview-row">
                    {newReport.evidenceImages.map((src, idx) => (
                      <img
                        key={idx}
                        src={src}
                        alt={`Bukti ${idx + 1}`}
                        className="br-upload-thumb"
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="br-modal-actions">
                <button
                  type="button"
                  className="btn-close-secondary"
                  onClick={() => setShowNewReportModal(false)}
                >
                  Batal
                </button>
                <button type="submit" className="btn-br-submit">
                  Kirim Pelaporan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
                  <div
                    key={ord.id}
                    className="order-item"
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setShowOrdersModal(false);
                      navigate(`/pesanan/${ord.id}`, { state: { order: ord } });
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
