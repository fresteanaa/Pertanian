import React, { useState, useRef, useMemo } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import './ProfilePage.css';

const DEFAULT_FARMER_PROFILE = {
  id: 'USR-02',
  username: 'rudi_hartanto',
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
  photoName: '',
  photoUrl:
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=80',
};

const DEFAULT_BUYER_PROFILE = {
  id: 'USR-01',
  username: 'ramayuda',
  fullName: 'Ramayuda Mahardika',
  businessName: '',
  email: 'ramayudaid@gmail.com',
  phone: '08132151775',
  fullAddress: 'Jl. Yos Sudarso, No 12',
  city: 'Bandar Lampung',
  district: 'Bumi Waras',
  subDistrict: 'Sukaraja',
  postalCode: '35224',
  role: 'Pembeli',
  status: 'Aktif',
  photoName: '',
  photoUrl:
    'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=700&q=80',
};

export default function ProfilePage({ mode = 'buyer' }) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const isAdminView = mode === 'admin-user';
  const isFarmerSelf = mode === 'farmer';

  const savedAuthUser = useMemo(() => {
    try {
      const u = localStorage.getItem('user');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  }, []);

  const initialProfile = useMemo(() => {
    if (isAdminView) {
      if (location.state?.user) {
        const u = location.state.user;
        const base = u.role === 'Petani' ? DEFAULT_FARMER_PROFILE : DEFAULT_BUYER_PROFILE;
        return {
          ...base,
          ...u,
          username: u.name || u.username || base.username,
          fullName: u.fullName || base.fullName,
          email: u.email || base.email,
          role: u.role || base.role,
          status: u.status || 'Aktif',
          photoUrl: u.photoUrl || base.photoUrl,
        };
      }
      try {
        const saved = JSON.parse(localStorage.getItem('pehtani_admin_users') || '[]');
        const found = id ? saved.find((u) => String(u.id) === String(id)) : saved[0];
        if (found) {
          const base = found.role === 'Petani' ? DEFAULT_FARMER_PROFILE : DEFAULT_BUYER_PROFILE;
          return {
            ...base,
            ...found,
            username: found.name || found.username || base.username,
            photoUrl: found.photoUrl || base.photoUrl,
          };
        }
      } catch {
        // ignore storage errors
      }
      return DEFAULT_BUYER_PROFILE;
    }

    const storageKey = isFarmerSelf ? 'pehtani_farmer_profile' : 'pehtani_buyer_profile';
    const base = isFarmerSelf ? DEFAULT_FARMER_PROFILE : DEFAULT_BUYER_PROFILE;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (saved) return { ...base, ...saved };
    } catch {
      // ignore storage errors
    }
    return {
      ...base,
      username: savedAuthUser?.name || base.username,
      email: savedAuthUser?.email || base.email,
    };
  }, [isAdminView, isFarmerSelf, id, location.state, savedAuthUser]);

  const [form, setForm] = useState(initialProfile);
  const [message, setMessage] = useState('');

  const showBusinessField = form.role === 'Petani';
  const showInlineBadges = !isFarmerSelf;
  const isActive = form.status !== 'Tidak Aktif';

  const headerName = isAdminView
    ? savedAuthUser?.role === 'admin'
      ? savedAuthUser.name
      : 'admin'
    : form.username;

  const homePath = isAdminView ? '/admin' : isFarmerSelf ? '/petani' : '/pembeli';

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (message) setMessage('');
  };

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        photoName: file.name,
        photoUrl: typeof reader.result === 'string' ? reader.result : prev.photoUrl,
      }));
    };
    reader.readAsDataURL(file);
  };

  const persistProfile = (nextData) => {
    try {
      if (isAdminView) {
        const saved = JSON.parse(localStorage.getItem('pehtani_admin_users') || '[]');
        const exists = saved.some((u) => String(u.id) === String(nextData.id));
        const normalized = {
          ...nextData,
          name: nextData.username || nextData.name,
        };
        const updated = exists
          ? saved.map((u) => (String(u.id) === String(nextData.id) ? { ...u, ...normalized } : u))
          : [normalized, ...saved];
        localStorage.setItem('pehtani_admin_users', JSON.stringify(updated));
      } else {
        const key = isFarmerSelf ? 'pehtani_farmer_profile' : 'pehtani_buyer_profile';
        localStorage.setItem(key, JSON.stringify(nextData));
      }
    } catch {
      // ignore storage errors
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    persistProfile(form);
    setMessage('Perubahan data diri berhasil disimpan.');
  };

  const handleToggleAccountStatus = () => {
    const nextStatus = isActive ? 'Tidak Aktif' : 'Aktif';
    const next = { ...form, status: nextStatus };
    setForm(next);
    persistProfile(next);
    setMessage(
      nextStatus === 'Tidak Aktif'
        ? 'Akun telah dinonaktifkan.'
        : 'Akun berhasil diaktifkan kembali.'
    );
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(homePath);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/masuk');
  };

  return (
    <div className="pf-page">
      {/* ─── Top Minimal Navbar ─── */}
      <header className="pf-top-navbar">
        <div className="pf-container pf-navbar-inner">
          <Link to={homePath} className="pf-logo">
            <span className="logo-peh">peh</span>
            <span className="logo-tani">tani</span>
          </Link>

          <div className="pf-profile-chip">
            <span className="pf-username">{headerName}</span>
            <span className="pf-avatar-icon" aria-hidden="true">
              <svg
                width="20"
                height="20"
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

      {/* ─── Main Content ─── */}
      <main className="pf-main">
        <div className="pf-container pf-content-wrap">
          <button type="button" className="pf-back-btn" onClick={handleBack}>
            <span className="pf-back-circle">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </span>
            <span>Kembali</span>
          </button>

          <form className="pf-grid" onSubmit={handleSubmit}>
            {/* ─── Kolom Kiri: Informasi Data Diri ─── */}
            <section className="pf-left-col">
              <div className="pf-title-row">
                <h1 className="pf-section-title">Informasi Data Diri</h1>
                {showInlineBadges && (
                  <div className="pf-badges-row">
                    <span
                      className={`pf-pill ${isActive ? 'pill-active' : 'pill-inactive'}`}
                    >
                      {isActive ? 'Aktif' : 'Tidak Aktif'}
                    </span>
                    <span
                      className={`pf-pill ${form.role === 'Petani' ? 'pill-farmer' : 'pill-buyer'}`}
                    >
                      {form.role}
                    </span>
                  </div>
                )}
              </div>

              <div className="pf-field">
                <label htmlFor="pf-fullName">Nama Lengkap:</label>
                <input
                  id="pf-fullName"
                  name="fullName"
                  type="text"
                  className="pf-input"
                  value={form.fullName}
                  onChange={handleChange}
                />
              </div>

              {showBusinessField && (
                <div className="pf-field">
                  <label htmlFor="pf-businessName">Nama Usaha:</label>
                  <input
                    id="pf-businessName"
                    name="businessName"
                    type="text"
                    className="pf-input"
                    value={form.businessName}
                    onChange={handleChange}
                  />
                </div>
              )}

              <div className="pf-field">
                <label htmlFor="pf-email">Email:</label>
                <input
                  id="pf-email"
                  name="email"
                  type="email"
                  className="pf-input"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>

              <div className="pf-field">
                <label htmlFor="pf-phone">No HP</label>
                <input
                  id="pf-phone"
                  name="phone"
                  type="tel"
                  className="pf-input"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="pf-field">
                <label htmlFor="pf-address">Alamat Lengkap</label>
                <input
                  id="pf-address"
                  name="fullAddress"
                  type="text"
                  className="pf-input"
                  value={form.fullAddress}
                  onChange={handleChange}
                />
              </div>

              <div className="pf-row-two">
                <div className="pf-field">
                  <label htmlFor="pf-city">Kota</label>
                  <input
                    id="pf-city"
                    name="city"
                    type="text"
                    className="pf-input"
                    value={form.city}
                    onChange={handleChange}
                  />
                </div>
                <div className="pf-field">
                  <label htmlFor="pf-district">Kecamatan</label>
                  <input
                    id="pf-district"
                    name="district"
                    type="text"
                    className="pf-input"
                    value={form.district}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="pf-row-two">
                <div className="pf-field">
                  <label htmlFor="pf-subDistrict">Kelurahan</label>
                  <input
                    id="pf-subDistrict"
                    name="subDistrict"
                    type="text"
                    className="pf-input"
                    value={form.subDistrict}
                    onChange={handleChange}
                  />
                </div>
                <div className="pf-field">
                  <label htmlFor="pf-postalCode">Kode Pos</label>
                  <input
                    id="pf-postalCode"
                    name="postalCode"
                    type="text"
                    className="pf-input"
                    value={form.postalCode}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </section>

            {/* ─── Kolom Kanan: Unggah Foto Profile & Aksi ─── */}
            <section className="pf-right-col">
              <h2 className="pf-section-title">Unggah Foto Profile</h2>

              <div className="pf-upload-bar">
                <input
                  type="text"
                  name="photoName"
                  className="pf-upload-name"
                  placeholder="Nama gambar"
                  value={form.photoName}
                  onChange={handleChange}
                  readOnly
                  onClick={() => fileInputRef.current?.click()}
                />
                <button
                  type="button"
                  className="pf-upload-btn"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Unggah foto profile"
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
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="pf-file-hidden"
                  onChange={handleFilePick}
                />
              </div>

              <div
                className="pf-photo-preview"
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
                title="Klik untuk mengganti foto profile"
              >
                <img src={form.photoUrl} alt={form.fullName} className="pf-photo-img" />
              </div>

              {message && <div className="pf-feedback-msg">{message}</div>}

              <div className="pf-actions-stack">
                <button
                  type="button"
                  className="btn-pf-deactivate"
                  onClick={handleToggleAccountStatus}
                >
                  {isActive ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
                </button>
                <button type="submit" className="btn-pf-save">
                  Konfirmasi Perubahan
                </button>
              </div>

              {!isAdminView && (
                <button
                  type="button"
                  className="pf-logout-link"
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
              )}
            </section>
          </form>
        </div>
      </main>
    </div>
  );
}
