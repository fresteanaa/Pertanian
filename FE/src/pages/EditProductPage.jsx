import React, { useState, useRef, useMemo } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import './AddProductPage.css';

const DEFAULT_FALLBACK_IMG =
  'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80';

const DEFAULT_EDIT_PRODUCT = {
  id: 1,
  name: 'Tomat Merah Segar',
  category: 'Sayuran',
  price: '12.000',
  priceUnit: 'Kg',
  stock: '50',
  stockUnit: 'Kg',
  description:
    'Tomat merah segar yang dipetik langsung dari kebun di dataran tinggi Lembang. Dengan rasa asam-manis yang seimbang dan tekstur yang juicy, tomat ini cocok untuk berbagai hidangan, mulai dari salad, saus, hingga jus. Kaya akan vitamin C dan antioksidan, tomat ini memberikan manfaat kesehatan yang baik dan dapat menunjang kebutuhan harian sayuran segar.',
  infoPenting:
    'Jenis: Sayuran Buah\nKualitas: Grade A (tanpa pestisida berbahaya)\nBerat per Paket: 1 kg\nPengiriman: Khusus wilayah Jawa Barat dan sekitarnya\nDaya Simpan: 5–7 hari di suhu ruangan atau hingga 14 hari dalam kulkas\nKeunggulan: Dipetik segar, kaya vitamin C, tanpa bahan kimia berbahaya',
  imageName: 'Tomat Merah',
  imagePreview: DEFAULT_FALLBACK_IMG,
  fullAddress: 'Jl. Ciumbuleuit No. 23, Kel. Ciumbuleuit, Kec. Cidadap',
  city: 'Bandung',
  district: 'Lembang',
};

function parseCropToForm(crop) {
  if (!crop) return DEFAULT_EDIT_PRODUCT;
  const priceDigits = String(crop.price || '').replace(/[^\d]/g, '');
  const formattedPrice = priceDigits
    ? Number(priceDigits).toLocaleString('id-ID')
    : DEFAULT_EDIT_PRODUCT.price;
  const priceParts = String(crop.price || '').split('/');
  const priceUnit = priceParts[1]?.trim() || 'Kg';

  const stockDigits = String(crop.stock || '').replace(/[^\d]/g, '') || '50';
  const stockUnitMatch = String(crop.stock || '').match(/[a-zA-Z]+/);
  const stockUnit = stockUnitMatch ? stockUnitMatch[0] : 'Kg';

  const locParts = String(crop.location || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const district = crop.district || (locParts.length >= 2 ? locParts[0] : DEFAULT_EDIT_PRODUCT.district);
  const city = crop.city || (locParts.length >= 2 ? locParts[1] : locParts[0] || DEFAULT_EDIT_PRODUCT.city);

  return {
    id: crop.id,
    name: crop.name || DEFAULT_EDIT_PRODUCT.name,
    category: crop.category || DEFAULT_EDIT_PRODUCT.category,
    price: formattedPrice,
    priceUnit,
    stock: stockDigits,
    stockUnit,
    description: crop.description || DEFAULT_EDIT_PRODUCT.description,
    infoPenting: crop.infoPenting || DEFAULT_EDIT_PRODUCT.infoPenting,
    imageName: crop.imageName || crop.name || DEFAULT_EDIT_PRODUCT.imageName,
    imagePreview: crop.img || DEFAULT_FALLBACK_IMG,
    fullAddress: crop.address || DEFAULT_EDIT_PRODUCT.fullAddress,
    city,
    district,
  };
}

export default function EditProductPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const initialForm = useMemo(() => {
    if (location.state?.crop) {
      return parseCropToForm(location.state.crop);
    }
    try {
      const saved = JSON.parse(localStorage.getItem('pehtani_farmer_harvests') || '[]');
      const found = id
        ? saved.find((item) => String(item.id) === String(id))
        : saved[0];
      if (found) return parseCropToForm(found);
    } catch {
      // ignore storage errors
    }
    return DEFAULT_EDIT_PRODUCT;
  }, [id, location.state]);

  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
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
        imageName: file.name.replace(/\.[^.]+$/, ''),
        imagePreview: typeof reader.result === 'string' ? reader.result : prev.imagePreview,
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price.trim() || !form.stock.trim()) {
      setError('Mohon lengkapi Nama Hasil Panen, Harga, dan Pasokan Tersedia.');
      return;
    }

    setSaving(true);
    const priceNum = Number(String(form.price).replace(/[^\d]/g, '')) || 0;
    const priceUnit = form.priceUnit.trim() || 'Kg';
    const stockUnit = form.stockUnit.trim() || 'Kg';
    const locationParts = [form.district.trim(), form.city.trim()].filter(Boolean);
    const locationStr =
      locationParts.length > 0 ? locationParts.join(', ') : form.fullAddress.trim();

    const updatedItem = {
      id: form.id,
      name: form.name.trim(),
      category: form.category || 'Sayuran',
      price: `Rp${priceNum.toLocaleString('id-ID')} / ${priceUnit}`,
      stock: `${String(form.stock).replace(/[^\d]/g, '') || form.stock} ${stockUnit}`,
      location: locationStr,
      address: form.fullAddress.trim(),
      city: form.city.trim(),
      district: form.district.trim(),
      description: form.description.trim(),
      infoPenting: form.infoPenting.trim(),
      imageName: form.imageName.trim(),
      img: form.imagePreview || DEFAULT_FALLBACK_IMG,
    };

    try {
      const existing = JSON.parse(localStorage.getItem('pehtani_farmer_harvests') || '[]');
      const exists = existing.some((item) => String(item.id) === String(updatedItem.id));
      const next = exists
        ? existing.map((item) =>
            String(item.id) === String(updatedItem.id) ? { ...item, ...updatedItem } : item
          )
        : [updatedItem, ...existing];
      localStorage.setItem('pehtani_farmer_harvests', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }

    setSaving(false);
    navigate('/petani');
  };

  const handleDelete = () => {
    const confirmed = window.confirm(
      `Yakin ingin menghapus hasil panen "${form.name}"?`
    );
    if (!confirmed) return;

    try {
      const existing = JSON.parse(localStorage.getItem('pehtani_farmer_harvests') || '[]');
      const next = existing.filter((item) => String(item.id) !== String(form.id));
      localStorage.setItem('pehtani_farmer_harvests', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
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
                      type="text"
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
                    type="text"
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
                  className="ap-textarea ap-textarea-tall"
                  placeholder="Deskripsi Hasil Panen"
                  value={form.description}
                  onChange={handleChange}
                />

                <textarea
                  name="infoPenting"
                  className="ap-textarea ap-textarea-tall"
                  placeholder="Info Penting"
                  value={form.infoPenting}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* ─── Kolom Kanan: Unggah Gambar, Lokasi & Hapus/Simpan ─── */}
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
                  />
                  <button
                    type="button"
                    className="ap-upload-btn"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Unggah gambar baru"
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
                  title="Klik untuk mengganti gambar"
                >
                  <img
                    src={form.imagePreview || DEFAULT_FALLBACK_IMG}
                    alt={form.name || 'Preview gambar hasil panen'}
                    className="ap-preview-img"
                  />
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

              <div className="ap-action-row">
                <button
                  type="button"
                  className="btn-ap-delete"
                  onClick={handleDelete}
                  aria-label="Hapus hasil panen"
                  title="Hapus hasil panen"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    <path d="M10 11v6" />
                    <path d="M14 11v6" />
                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                  </svg>
                </button>
                <button
                  type="submit"
                  className="btn-ap-submit"
                  disabled={saving}
                >
                  {saving ? 'Menyimpan...' : 'Konfirmasi Perubahan'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
