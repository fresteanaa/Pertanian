import React, { useState, useRef, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { farmerApi } from '../services/api';
import './AddProductPage.css';

const DEFAULT_FALLBACK_IMG =
  'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80';

export default function AddProductPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    price: '',
    priceUnit: '',
    stock: '',
    stockUnit: '',
    description: '',
    infoPenting: '',
    imageName: '',
    imagePreview: '',
    fullAddress: '',
    city: '',
    district: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const savedUser = useMemo(() => {
    try {
      const u = localStorage.getItem('user');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  }, []);
  const farmerName = savedUser?.name || 'rudi_hartanto';

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        imageName: file.name,
        imagePreview: typeof reader.result === 'string' ? reader.result : '',
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/petani');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/masuk');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price.trim() || !form.stock.trim()) {
      setError('Mohon isi Nama Hasil Panen, Harga, dan Pasokan Tersedia.');
      return;
    }

    setSubmitting(true);
    const priceNum = Number(String(form.price).replace(/[^\d]/g, '')) || 0;
    const priceUnit = form.priceUnit.trim() || 'Kg';
    const stockUnit = form.stockUnit.trim() || 'Kg';
    const locationParts = [form.district.trim(), form.city.trim()].filter(Boolean);
    const locationStr = locationParts.length > 0 ? locationParts.join(', ') : form.fullAddress.trim() || 'Indonesia';

    const payload = {
      id: Date.now(),
      name: form.name.trim(),
      category: 'Sayuran',
      price: `Rp${priceNum.toLocaleString('id-ID')} / ${priceUnit}`,
      stock: `${form.stock.trim()} ${stockUnit}`,
      location: locationStr,
      address: form.fullAddress.trim(),
      description: form.description.trim(),
      infoPenting: form.infoPenting.trim(),
      img: form.imagePreview || DEFAULT_FALLBACK_IMG,
    };

    try {
      await farmerApi.addHarvest(payload);
    } catch {
      // tetap simpan di localStorage jika backend offline
    }

    try {
      const existing = JSON.parse(localStorage.getItem('pehtani_farmer_harvests') || '[]');
      localStorage.setItem('pehtani_farmer_harvests', JSON.stringify([payload, ...existing]));
    } catch {
      // ignore storage errors
    }

    setSubmitting(false);
    navigate('/petani');
  };

  return (
    <div className="add-product-page">
      {/* ─── Top Minimal Navbar ─── */}
      <header className="ap-top-navbar">
        <div className="ap-container ap-navbar-inner">
          <Link to="/petani" className="ap-logo">
            <span className="logo-peh">peh</span>
            <span className="logo-tani">tani</span>
          </Link>

          <div className="ap-profile-wrap">
            <button
              type="button"
              className="ap-profile-chip"
              onClick={() => setShowProfileMenu((prev) => !prev)}
            >
              <span className="ap-username">{farmerName}</span>
              <span className="ap-avatar-icon" aria-hidden="true">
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
            </button>

            {showProfileMenu && (
              <div className="ap-profile-dropdown">
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    navigate('/petani');
                  }}
                >
                  Beranda Petani
                </button>
                <button
                  type="button"
                  className="text-danger"
                  onClick={handleLogout}
                >
                  Keluar Akun
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ─── Main Content ─── */}
      <main className="ap-main">
        <div className="ap-container ap-content-wrap">
          <button type="button" className="ap-back-btn" onClick={handleBack}>
            <span className="ap-back-circle">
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

          {error && <div className="ap-error-box">{error}</div>}

          <form className="ap-grid" onSubmit={handleSubmit} noValidate>
            {/* ─── Kolom Kiri: Informasi Hasil Panen & Deskripsi ─── */}
            <div className="ap-left-col">
              <div className="ap-section">
                <h2 className="ap-section-title">Informasi Hasil Panen</h2>

                <input
                  type="text"
                  name="name"
                  className="ap-input"
                  placeholder="Nama Hasil Panen"
                  value={form.name}
                  onChange={handleChange}
                />

                <div className="ap-row-price">
                  <div className="ap-rp-group">
                    <span className="ap-rp-prefix">Rp</span>
                    <input
                      type="number"
                      name="price"
                      className="ap-input ap-rp-input"
                      placeholder="Harga"
                      value={form.price}
                      onChange={handleChange}
                    />
                  </div>
                  <input
                    type="text"
                    name="priceUnit"
                    className="ap-input"
                    placeholder="Satuan"
                    value={form.priceUnit}
                    onChange={handleChange}
                  />
                </div>

                <div className="ap-row-two">
                  <input
                    type="number"
                    name="stock"
                    className="ap-input"
                    placeholder="Pasokan Tersedia"
                    value={form.stock}
                    onChange={handleChange}
                  />
                  <input
                    type="text"
                    name="stockUnit"
                    className="ap-input"
                    placeholder="Satuan"
                    value={form.stockUnit}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="ap-section">
                <h2 className="ap-section-title">Deskripsi</h2>

                <textarea
                  name="description"
                  className="ap-textarea"
                  placeholder="Deskripsi Hasil Panen"
                  value={form.description}
                  onChange={handleChange}
                />

                <textarea
                  name="infoPenting"
                  className="ap-textarea"
                  placeholder="Info Penting"
                  value={form.infoPenting}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* ─── Kolom Kanan: Unggah Gambar, Lokasi & Submit ─── */}
            <div className="ap-right-col">
              <div className="ap-section">
                <h2 className="ap-section-title">Unggah Gambar</h2>

                <div className="ap-upload-bar">
                  <input
                    type="text"
                    name="imageName"
                    className="ap-upload-name"
                    placeholder="Nama gambar"
                    value={form.imageName}
                    onChange={handleChange}
                    readOnly
                    onClick={() => fileInputRef.current?.click()}
                  />
                  <button
                    type="button"
                    className="ap-upload-btn"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Unggah gambar"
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
                    className="ap-file-hidden"
                    onChange={handleFilePick}
                  />
                </div>

                <div
                  className="ap-preview-box"
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
                >
                  {form.imagePreview ? (
                    <img
                      src={form.imagePreview}
                      alt="Preview gambar hasil panen"
                      className="ap-preview-img"
                    />
                  ) : (
                    <div className="ap-preview-placeholder">
                      <svg
                        width="58"
                        height="58"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#111827"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="7" y="3" width="14" height="14" rx="2" />
                        <path d="M3 7v12a2 2 0 0 0 2 2h12" />
                        <circle cx="12" cy="8.5" r="1.5" fill="#111827" />
                        <path d="M21 13l-4.5-4.5L10 15" />
                      </svg>
                      <span>Preview Gambar</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="ap-section">
                <h2 className="ap-section-title">Asal Hasil Panen (Lokasi)</h2>

                <input
                  type="text"
                  name="fullAddress"
                  className="ap-input"
                  placeholder="Alamat Lengkap"
                  value={form.fullAddress}
                  onChange={handleChange}
                />

                <div className="ap-row-location">
                  <input
                    type="text"
                    name="city"
                    className="ap-input"
                    placeholder="Kota"
                    value={form.city}
                    onChange={handleChange}
                  />
                  <input
                    type="text"
                    name="district"
                    className="ap-input"
                    placeholder="Kecamatan"
                    value={form.district}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-ap-submit"
                disabled={submitting}
              >
                {submitting ? 'Menyimpan...' : 'Tambah Produk'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
