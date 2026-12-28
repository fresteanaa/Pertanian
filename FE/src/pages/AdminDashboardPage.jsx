import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './AdminDashboardPage.css';

const DEFAULT_REPORTS = [
  {
    id: 'REP-001',
    date: '1 November 2024',
    title: 'Pembayaran Gagal',
    description:
      'Sudah mencoba pembayaran melalui transfer bank, tetapi status tetap tertunda meskipun dana sudah terpotong. Mohon bantuan untuk pengecekan.',
    reporter: 'ramayuda',
    status: 'Menunggu Tindak Lanjut',
  },
  {
    id: 'REP-002',
    date: '12 Oktober 2024',
    title: 'Kesalahan Harga',
    description:
      'Harga tomat berubah menjadi sangat mahal saat akan checkout. Harga di halaman produk berbeda dengan harga di keranjang.',
    reporter: 'ramayuda',
    status: 'Selesai',
  },
  {
    id: 'REP-003',
    date: '12 Oktober 2024',
    title: 'Kesalahan Harga',
    description:
      'Harga tomat berubah menjadi sangat mahal saat akan checkout. Harga di halaman produk berbeda dengan harga di keranjang.',
    reporter: 'ramayuda',
    status: 'Selesai',
  },
  {
    id: 'REP-004',
    date: '12 Oktober 2024',
    title: 'Kesalahan Harga',
    description:
      'Harga tomat berubah menjadi sangat mahal saat akan checkout. Harga di halaman produk berbeda dengan harga di keranjang.',
    reporter: 'ramayuda',
    status: 'Selesai',
  },
];

const DEFAULT_USERS = [
  {
    id: 'USR-01',
    name: 'ramayuda',
    fullName: 'Ramayuda Mahardika',
    email: 'ramayudaid@gmail.com',
    phone: '08132151775',
    fullAddress: 'Jl. Yos Sudarso, No 12',
    city: 'Bandar Lampung',
    district: 'Bumi Waras',
    subDistrict: 'Sukaraja',
    postalCode: '35224',
    role: 'Pembeli',
    status: 'Aktif',
  },
  {
    id: 'USR-02',
    name: 'rudi_hartanto',
    fullName: 'Rudi Hartanto',
    businessName: 'Pertanian Makmur Jaya',
    email: 'rudihartanto@gmail.com',
    phone: '08132151775',
    fullAddress: 'Jl. Sudirman, No 12',
    city: 'Bandung',
    district: 'Bumi Waras',
    subDistrict: 'Sukaraja',
    postalCode: '31566',
    role: 'Petani',
    status: 'Aktif',
  },
  {
    id: 'USR-03',
    name: 'budi_santoso',
    fullName: 'Budi santoso',
    email: 'budisants@gmail.com',
    phone: '085611223344',
    fullAddress: 'Jl. Kemang Raya No. 88',
    city: 'Jakarta Selatan',
    district: 'Mampang Prapatan',
    subDistrict: 'Bangka',
    postalCode: '12730',
    role: 'Pembeli',
    status: 'Aktif',
  },
  {
    id: 'USR-04',
    name: 'dewi_lestari',
    fullName: 'Dewi Lestari',
    businessName: 'Kebun Lestari Organik',
    email: 'dewiltzy@gmail.com',
    phone: '081299887766',
    fullAddress: 'Jl. Raya Lembang No. 5',
    city: 'Bandung Barat',
    district: 'Lembang',
    subDistrict: 'Kayuambon',
    postalCode: '40391',
    role: 'Petani',
    status: 'Tidak Aktif',
  },
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(() =>
    location.pathname.includes('/pengguna') ? 'users' : 'reports'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    if (location.pathname.includes('/pengguna')) {
      setActiveTab('users');
    }
  }, [location.pathname]);

  const [reports, setReports] = useState(() => {
    try {
      const saved = localStorage.getItem('pehtani_admin_reports');
      return saved ? JSON.parse(saved) : DEFAULT_REPORTS;
    } catch {
      return DEFAULT_REPORTS;
    }
  });

  const [users] = useState(() => {
    try {
      const saved = localStorage.getItem('pehtani_admin_users');
      return saved ? JSON.parse(saved) : DEFAULT_USERS;
    } catch {
      return DEFAULT_USERS;
    }
  });

  const savedUser = useMemo(() => {
    try {
      const u = localStorage.getItem('user');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  }, []);
  const adminName = savedUser?.role === 'admin' ? savedUser.name : 'admin';

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return reports;
    return reports.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.reporter.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q) ||
        r.date.toLowerCase().includes(q)
    );
  }, [reports, searchQuery]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.name || '').toLowerCase().includes(q) ||
        (u.fullName || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.role || '').toLowerCase().includes(q) ||
        (u.status || '').toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  const handleToggleStatus = (reportId) => {
    const updated = reports.map((item) => {
      if (item.id !== reportId) return item;
      const nextStatus =
        item.status === 'Selesai' ? 'Menunggu Tindak Lanjut' : 'Selesai';
      return { ...item, status: nextStatus };
    });
    setReports(updated);
    if (selectedReport?.id === reportId) {
      const found = updated.find((r) => r.id === reportId);
      setSelectedReport(found || null);
    }
    try {
      localStorage.setItem('pehtani_admin_reports', JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/masuk');
  };

  return (
    <div className="admin-dashboard">
      {/* ─── Top Navbar ─── */}
      <header className="admin-top-navbar">
        <div className="admin-container admin-navbar-inner">
          <Link to="/admin" className="admin-logo">
            <span className="logo-peh">peh</span>
            <span className="logo-tani">tani</span>
          </Link>

          <div className="admin-search-wrap">
            <input
              type="text"
              className="admin-search-input"
              placeholder="pencarian..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Pencarian"
            />
          </div>

          <div className="admin-profile-chip">
            <span className="admin-username">{adminName}</span>
            <span className="admin-avatar-icon" aria-hidden="true">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#008468"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </span>
          </div>
        </div>
      </header>

      {/* ─── Main Body ─── */}
      <main className="admin-main">
        <div className="admin-container">
          <h1 className="admin-page-title">
            {activeTab === 'reports' ? 'Daftar Pelaporan' : 'Daftar Pengguna'}
          </h1>

          <div className="admin-layout-grid">
            {/* ─── Left Sidebar ─── */}
            <aside className="admin-sidebar">
              <nav className="admin-sidebar-menu" aria-label="Menu Admin">
                <button
                  type="button"
                  className={`admin-menu-item ${activeTab === 'users' ? 'active' : ''}`}
                  onClick={() => setActiveTab('users')}
                >
                  <span className="admin-menu-left">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
                    </svg>
                    <span>Daftar Pengguna</span>
                  </span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>

                <button
                  type="button"
                  className={`admin-menu-item ${activeTab === 'reports' ? 'active' : ''}`}
                  onClick={() => setActiveTab('reports')}
                >
                  <span className="admin-menu-left">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14H7v-2h3v2zm0-4H7v-2h3v2zm0-4H7V7h3v2zm7 8h-5v-2h5v2zm0-4h-5v-2h5v2zm0-4h-5V7h5v2z" />
                    </svg>
                    <span>Pelaporan</span>
                  </span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </nav>

              <button
                type="button"
                className="admin-logout-btn"
                onClick={handleLogout}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#008468"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                <span>Keluar</span>
              </button>
            </aside>

            {/* ─── Right Content ─── */}
            <section className="admin-content-area">
              {activeTab === 'reports' ? (
                filteredReports.length === 0 ? (
                  <div className="admin-empty-state">
                    Tidak ada pelaporan yang sesuai dengan pencarian.
                  </div>
                ) : (
                  <div className="admin-reports-grid">
                    {filteredReports.map((report) => {
                      const isDone = report.status === 'Selesai';
                      return (
                        <article
                          key={report.id}
                          className="admin-report-card"
                          onClick={() =>
                            navigate(`/admin/pelaporan/${report.id}`, {
                              state: { report },
                            })
                          }
                        >
                          <div className="report-date">{report.date}</div>
                          <h2 className="report-title">{report.title}</h2>
                          <p className="report-desc">{report.description}</p>
                          <div className="report-reporter">
                            Pelapor: <span>{report.reporter}</span>
                          </div>
                          <button
                            type="button"
                            className={`report-status-pill ${isDone ? 'status-done' : 'status-pending'}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleStatus(report.id);
                            }}
                            title="Klik untuk ubah status pelaporan"
                          >
                            {report.status}
                          </button>
                        </article>
                      );
                    })}
                  </div>
                )
              ) : filteredUsers.length === 0 ? (
                <div className="admin-empty-state">
                  Tidak ada pengguna yang sesuai dengan pencarian.
                </div>
              ) : (
                <div className="admin-users-table-wrap">
                  <table className="admin-users-table">
                    <thead>
                      <tr>
                        <th>Nama Pengguna</th>
                        <th>Nama Lengkap</th>
                        <th>Email</th>
                        <th>Jenis Pengguna</th>
                        <th>Status Pengguna</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((usr) => {
                        const isFarmer = usr.role === 'Petani';
                        const isActive = usr.status !== 'Tidak Aktif';
                        return (
                          <tr
                            key={usr.id}
                            className="admin-user-row"
                            onClick={() =>
                              navigate(`/admin/pengguna/${usr.id}`, {
                                state: { user: usr },
                              })
                            }
                          >
                            <td>{usr.name}</td>
                            <td>{usr.fullName}</td>
                            <td>{usr.email}</td>
                            <td>
                              <span
                                className={`table-pill ${isFarmer ? 'pill-petani' : 'pill-pembeli'}`}
                              >
                                {usr.role}
                              </span>
                            </td>
                            <td>
                              <span
                                className={`table-pill ${isActive ? 'pill-aktif' : 'pill-nonaktif'}`}
                              >
                                {isActive ? 'Aktif' : 'Tidak Aktif'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      {/* ─── Modal Detail Pelaporan ─── */}
      {selectedReport && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setSelectedReport(null)}
        >
          <div
            className="admin-modal-box"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div>
                <div className="report-date">{selectedReport.date}</div>
                <h2>{selectedReport.title}</h2>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setSelectedReport(null)}
                aria-label="Tutup modal"
              >
                &times;
              </button>
            </div>
            <p className="admin-modal-desc">{selectedReport.description}</p>
            <div className="report-reporter">
              Pelapor: <span>{selectedReport.reporter}</span>
            </div>
            <div className="admin-modal-actions">
              <button
                type="button"
                className={`report-status-pill ${
                  selectedReport.status === 'Selesai'
                    ? 'status-done'
                    : 'status-pending'
                }`}
                onClick={() => handleToggleStatus(selectedReport.id)}
              >
                {selectedReport.status}
              </button>
              <button
                type="button"
                className="admin-btn-toggle-action"
                onClick={() => handleToggleStatus(selectedReport.id)}
              >
                {selectedReport.status === 'Selesai'
                  ? 'Tandai Menunggu Tindak Lanjut'
                  : 'Tandai Selesai'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
