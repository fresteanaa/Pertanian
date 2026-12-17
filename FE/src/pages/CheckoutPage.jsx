import React, { useState, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { INITIAL_PRODUCTS, parsePriceNumber } from '../data/productsData';
import { farmerApi } from '../services/api';
import './CheckoutPage.css';

const SHIPPING_FEE = 1000;
const HANDLING_FEE = 2500;

export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();

  // Ambil item dari state navigasi, atau sessionStorage, atau fallback Tomat Merah Segar x2 kg
  const checkoutData = useMemo(() => {
    if (location.state?.product) {
      return {
        product: location.state.product,
        qty: Number(location.state.qty) || 1,
      };
    }
    try {
      const saved = sessionStorage.getItem('pehtani_pending_checkout');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.product) {
          return {
            product: parsed.product,
            qty: Number(parsed.qty) || 1,
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return {
      product: INITIAL_PRODUCTS[0],
      qty: 2,
    };
  }, [location.state]);

  const { product, qty } = checkoutData;
  const unitPrice = parsePriceNumber(product.price);
  const productSubtotal = unitPrice * qty;
  const totalPayment = productSubtotal + SHIPPING_FEE + HANDLING_FEE;

  const savedUser = useMemo(() => {
    try {
      const u = localStorage.getItem('user');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  }, []);
  const userName = savedUser?.name || 'ramayuda';

  const [form, setForm] = useState({
    noHp: '',
    namaPenerima: '',
    alamatLengkap: '',
    kota: '',
    kecamatan: '',
    kelurahan: '',
    kodePos: '',
    catatanPetani: '',
    catatanKurir: '',
  });
  const [error, setError] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(`/produk/${product.id}`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/masuk');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      !form.noHp.trim() ||
      !form.namaPenerima.trim() ||
      !form.alamatLengkap.trim() ||
      !form.kota.trim() ||
      !form.kecamatan.trim() ||
      !form.kelurahan.trim() ||
      !form.kodePos.trim()
    ) {
      setError('Mohon lengkapi kontak dan seluruh detail alamat pengiriman.');
      return;
    }

    const orderId = `ORD-${Date.now().toString().slice(-4)}`;
    const fullAddress = `${form.alamatLengkap.trim()}, Kel. ${form.kelurahan.trim()}, Kec. ${form.kecamatan.trim()}, ${form.kota.trim()} ${form.kodePos.trim()}`;

    const buyerOrder = {
      id: orderId,
      productName: product.name,
      quantityKg: qty,
      totalPrice: `Rp${totalPayment.toLocaleString('id-ID')}`,
      status: 'Menunggu Konfirmasi',
      address: fullAddress,
      recipient: form.namaPenerima.trim(),
      phone: form.noHp.trim(),
      farmerNote: form.catatanPetani.trim(),
      courierNote: form.catatanKurir.trim(),
      img: product.img,
    };

    try {
      const existingBuyer = JSON.parse(localStorage.getItem('pehtani_buyer_orders') || '[]');
      localStorage.setItem('pehtani_buyer_orders', JSON.stringify([buyerOrder, ...existingBuyer]));

      // Sinkronkan juga ke daftar pesanan masuk petani
      const existingFarmer = JSON.parse(localStorage.getItem('pehtani_farmer_orders') || '[]');
      const farmerOrder = {
        id: orderId,
        buyerName: form.namaPenerima.trim(),
        productName: product.name,
        productImg: product.img,
        unitPrice,
        quantityKg: qty,
        quantity: `${qty} Kg`,
        productSubtotal,
        shippingFee: SHIPPING_FEE,
        handlingFee: HANDLING_FEE,
        totalPayment,
        totalPrice: `Rp${totalPayment.toLocaleString('id-ID')}`,
        status: 'Menunggu Konfirmasi Petani',
        orderDate: 'Baru saja',
        location: `${form.kota.trim()}`,
        payment: {
          method: 'Transfer Bank',
          paymentNumber: `312312412515${Date.now().toString().slice(-5)}`,
          accountNumber: '1238851789',
          bankName: 'BCA',
          accountHolder: form.namaPenerima.trim(),
        },
        shipping: {
          phone: form.noHp.trim(),
          recipientName: form.namaPenerima.trim(),
          fullAddress: form.alamatLengkap.trim(),
          city: form.kota.trim(),
          postalCode: form.kodePos.trim(),
          farmerNote: form.catatanPetani.trim() || '-',
          courierNote: form.catatanKurir.trim() || '-',
        },
      };
      localStorage.setItem('pehtani_farmer_orders', JSON.stringify([farmerOrder, ...existingFarmer]));
      farmerApi.createOrder(farmerOrder);
    } catch {
      // ignore storage errors
    }

    sessionStorage.removeItem('pehtani_pending_checkout');
    setConfirmedOrder(buyerOrder);
  };

  return (
    <div className="checkout-page">
      {/* ─── Top Minimal Header ─── */}
      <header className="checkout-header">
        <div className="checkout-header-inner">
          <Link to="/pembeli" className="checkout-logo">
            <span className="logo-peh">peh</span>
            <span className="logo-tani">tani</span>
          </Link>

          <div className="checkout-profile-wrap">
            <button
              type="button"
              className="checkout-profile-chip"
              onClick={() => setShowProfileMenu((prev) => !prev)}
            >
              <span className="checkout-username">{userName}</span>
              <span className="checkout-avatar-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </span>
            </button>

            {showProfileMenu && (
              <div className="checkout-profile-dropdown">
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    navigate('/pembeli');
                  }}
                >
                  Kembali ke Beranda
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

      {/* ─── Split 2-Column Content ─── */}
      <main className="checkout-split-grid">
        {/* Kolom Kiri: Form Kontak, Alamat Pengiriman & Catatan */}
        <section className="checkout-left-pane">
          <div className="checkout-pane-inner">
            <button type="button" className="checkout-back-btn" onClick={handleBack}>
              <span className="checkout-back-circle">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6"></polyline>
                </svg>
              </span>
              <span>Kembali</span>
            </button>

            <form className="checkout-form" onSubmit={handleSubmit} noValidate>
              {error && <div className="checkout-error-box">{error}</div>}

              {/* Kontak */}
              <div className="checkout-group">
                <h2 className="checkout-section-title">Kontak</h2>
                <input
                  type="tel"
                  name="noHp"
                  value={form.noHp}
                  onChange={handleChange}
                  placeholder="No Hp"
                  className="checkout-input"
                  required
                />
              </div>

              {/* Alamat Pengiriman */}
              <div className="checkout-group">
                <h2 className="checkout-section-title">Alamat Pengiriman</h2>
                <input
                  type="text"
                  name="namaPenerima"
                  value={form.namaPenerima}
                  onChange={handleChange}
                  placeholder="Nama Penerima"
                  className="checkout-input"
                  required
                />
                <input
                  type="text"
                  name="alamatLengkap"
                  value={form.alamatLengkap}
                  onChange={handleChange}
                  placeholder="Alamat Lengkap"
                  className="checkout-input"
                  required
                />
                <div className="checkout-two-col">
                  <input
                    type="text"
                    name="kota"
                    value={form.kota}
                    onChange={handleChange}
                    placeholder="Kota"
                    className="checkout-input"
                    required
                  />
                  <input
                    type="text"
                    name="kecamatan"
                    value={form.kecamatan}
                    onChange={handleChange}
                    placeholder="Kecamatan"
                    className="checkout-input"
                    required
                  />
                </div>
                <div className="checkout-two-col">
                  <input
                    type="text"
                    name="kelurahan"
                    value={form.kelurahan}
                    onChange={handleChange}
                    placeholder="Kelurahan"
                    className="checkout-input"
                    required
                  />
                  <input
                    type="text"
                    name="kodePos"
                    value={form.kodePos}
                    onChange={handleChange}
                    placeholder="Kode Pos"
                    className="checkout-input"
                    required
                  />
                </div>
              </div>

              {/* Catatan Pembeli */}
              <div className="checkout-group">
                <h2 className="checkout-section-title">Catatan Pembeli</h2>
                <input
                  type="text"
                  name="catatanPetani"
                  value={form.catatanPetani}
                  onChange={handleChange}
                  placeholder="Catatan Untuk Petani"
                  className="checkout-input"
                />
                <input
                  type="text"
                  name="catatanKurir"
                  value={form.catatanKurir}
                  onChange={handleChange}
                  placeholder="Catatan Untuk Kurir"
                  className="checkout-input"
                />
              </div>

              <button type="submit" className="btn-confirm-checkout">
                Konfirmasi Pesanan
              </button>
            </form>
          </div>
        </section>

        {/* Kolom Kanan: Daftar Pemesanan & Rincian Pembayaran */}
        <aside className="checkout-right-pane">
          <div className="checkout-pane-inner checkout-summary-inner">
            <span className="summary-kicker">Daftar Pemesanan</span>

            <div className="summary-product-row">
              <img src={product.img} alt={product.name} className="summary-product-thumb" />
              <div className="summary-product-info">
                <h3 className="summary-product-name">{product.name}</h3>
                <span className="summary-product-unit-price">
                  {product.price} / kg
                </span>
              </div>
              <span className="summary-product-qty">x{qty} kg</span>
            </div>

            <div className="payment-breakdown">
              <h2 className="checkout-section-title">Rincian Pembayaran</h2>

              <div className="payment-row">
                <span>Subtotal untuk Produk</span>
                <span>Rp{productSubtotal.toLocaleString('id-ID')}</span>
              </div>
              <div className="payment-row">
                <span>Subtotal Pengiriman</span>
                <span>Rp{SHIPPING_FEE.toLocaleString('id-ID')}</span>
              </div>
              <div className="payment-row">
                <span>Biaya Penanganan</span>
                <span>Rp{HANDLING_FEE.toLocaleString('id-ID')}</span>
              </div>

              <div className="payment-row payment-total-row">
                <span>Total Pembayaran</span>
                <span>Rp{totalPayment.toLocaleString('id-ID')}</span>
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* ─── Modal Konfirmasi Pesanan Berhasil ─── */}
      {confirmedOrder && (
        <div className="checkout-modal-backdrop" onClick={() => navigate('/pembeli')}>
          <div className="checkout-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="checkout-success-icon">&#10003;</div>
            <h2>Pesanan Berhasil Dibuat!</h2>
            <p className="checkout-order-code">Kode Pesanan: <strong>{confirmedOrder.id}</strong></p>
            <div className="checkout-success-detail">
              <div><strong>Produk:</strong> {confirmedOrder.productName} (x{confirmedOrder.quantityKg} kg)</div>
              <div><strong>Penerima:</strong> {confirmedOrder.recipient} ({confirmedOrder.phone})</div>
              <div><strong>Alamat:</strong> {confirmedOrder.address}</div>
              <div><strong>Total Bayar:</strong> <span className="text-green">{confirmedOrder.totalPrice}</span></div>
            </div>
            <div className="checkout-modal-actions">
              <button
                type="button"
                className="btn-modal-primary"
                onClick={() => navigate('/pembeli?orders=open')}
              >
                Lihat Pesanan Saya
              </button>
              <button
                type="button"
                className="btn-modal-secondary"
                onClick={() => navigate('/pasar')}
              >
                Lanjut Belanja
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
