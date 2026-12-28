import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { farmerApi } from '../services/api';
import './FarmerOrderDetailPage.css';

const FALLBACK_ORDER = {
  id: 'ORD-101',
  buyerName: 'Ramayuda Mahardika',
  productName: 'Tomat Merah Segar',
  productImg:
    'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80',
  unitPrice: 12000,
  quantityKg: 2,
  quantity: '2 Kg',
  productSubtotal: 24000,
  shippingFee: 1000,
  handlingFee: 2500,
  totalPayment: 27500,
  totalPrice: 'Rp27.500',
  status: 'Menunggu Konfirmasi Petani',
  orderDate: '16 Nov 2026, 14:30 WIB',
  location: 'Bandar Lampung',
  payment: {
    method: 'Transfer Bank',
    paymentNumber: '31231241251556132',
    accountNumber: '1238851789',
    bankName: 'BCA',
    accountHolder: 'Ramayuda Mahardika',
  },
  shipping: {
    phone: '082377384325',
    recipientName: 'Ramayuda Mahardika',
    fullAddress: 'Jl. Yos Sudarso, No. 12',
    city: 'Bandar Lampung',
    postalCode: '35228',
    farmerNote: 'Pastikan tomat dalam kondisi segar, tanpa lecet.',
    courierNote: 'Tinggalkan di pos satpam jika saya sedang tidak di rumah.',
  },
};

function formatRupiah(value) {
  const num = Number(value) || 0;
  return `Rp${num.toLocaleString('id-ID')}`;
}

function normalizeOrder(raw) {
  if (!raw) return FALLBACK_ORDER;
  const qtyNum =
    Number(raw.quantityKg) ||
    Number(String(raw.quantity || '').replace(/[^\d]/g, '')) ||
    2;
  const unitPrice = Number(raw.unitPrice) || 12000;
  const productSubtotal = Number(raw.productSubtotal) || unitPrice * qtyNum;
  const shippingFee = Number(raw.shippingFee ?? 1000);
  const handlingFee = Number(raw.handlingFee ?? 2500);
  const totalPayment =
    Number(raw.totalPayment) ||
    Number(String(raw.totalPrice || '').replace(/[^\d]/g, '')) ||
    productSubtotal + shippingFee + handlingFee;

  return {
    ...FALLBACK_ORDER,
    ...raw,
    productImg:
      raw.productImg || raw.img || FALLBACK_ORDER.productImg,
    unitPrice,
    quantityKg: qtyNum,
    productSubtotal,
    shippingFee,
    handlingFee,
    totalPayment,
    payment: {
      ...FALLBACK_ORDER.payment,
      ...(raw.payment || {}),
      accountHolder:
        raw.payment?.accountHolder ||
        raw.buyerName ||
        FALLBACK_ORDER.payment.accountHolder,
    },
    shipping: {
      ...FALLBACK_ORDER.shipping,
      ...(raw.shipping || {}),
      phone: raw.shipping?.phone || raw.phone || FALLBACK_ORDER.shipping.phone,
      recipientName:
        raw.shipping?.recipientName ||
        raw.recipient ||
        raw.buyerName ||
        FALLBACK_ORDER.shipping.recipientName,
      fullAddress:
        raw.shipping?.fullAddress ||
        raw.address ||
        FALLBACK_ORDER.shipping.fullAddress,
      city: raw.shipping?.city || raw.location || FALLBACK_ORDER.shipping.city,
      postalCode:
        raw.shipping?.postalCode ||
        raw.postalCode ||
        FALLBACK_ORDER.shipping.postalCode,
      farmerNote:
        raw.shipping?.farmerNote ||
        raw.farmerNote ||
        FALLBACK_ORDER.shipping.farmerNote,
      courierNote:
        raw.shipping?.courierNote ||
        raw.courierNote ||
        FALLBACK_ORDER.shipping.courierNote,
    },
  };
}

export default function FarmerOrderDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [order, setOrder] = useState(() => {
    if (location.state?.order) {
      return normalizeOrder(location.state.order);
    }
    try {
      const saved = JSON.parse(localStorage.getItem('pehtani_farmer_orders') || '[]');
      const found = id ? saved.find((o) => String(o.id) === String(id)) : saved[0];
      if (found) return normalizeOrder(found);
    } catch {
      // ignore storage errors
    }
    return FALLBACK_ORDER;
  });

  const [confirming, setConfirming] = useState(false);
  const [confirmSuccess, setConfirmSuccess] = useState('');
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

  useEffect(() => {
    let active = true;
    async function loadDetail() {
      const targetId = id || order.id;
      const apiOrder = await farmerApi.getOrderById(targetId);
      if (active && apiOrder) {
        setOrder(normalizeOrder(apiOrder));
      }
    }
    loadDetail();
    return () => {
      active = false;
    };
  }, [id]);

  const isConfirmed = order.status === 'Dikonfirmasi';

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

  const handleConfirmOrder = async () => {
    if (isConfirmed || confirming) return;
    setConfirming(true);

    await farmerApi.confirmOrder(order.id);
    const updatedOrder = { ...order, status: 'Dikonfirmasi' };
    setOrder(updatedOrder);
    setConfirmSuccess(`Pesanan ${order.id} berhasil dikonfirmasi!`);

    try {
      const existingFarmer = JSON.parse(
        localStorage.getItem('pehtani_farmer_orders') || '[]'
      );
      const exists = existingFarmer.some((o) => String(o.id) === String(order.id));
      const nextFarmer = exists
        ? existingFarmer.map((o) =>
            String(o.id) === String(order.id)
              ? { ...o, status: 'Dikonfirmasi' }
              : o
          )
        : [updatedOrder, ...existingFarmer];
      localStorage.setItem('pehtani_farmer_orders', JSON.stringify(nextFarmer));

      const existingBuyer = JSON.parse(
        localStorage.getItem('pehtani_buyer_orders') || '[]'
      );
      const nextBuyer = existingBuyer.map((o) =>
        String(o.id) === String(order.id)
          ? { ...o, status: 'Dikonfirmasi Petani' }
          : o
      );
      localStorage.setItem('pehtani_buyer_orders', JSON.stringify(nextBuyer));
    } catch {
      // ignore storage errors
    }

    setConfirming(false);
  };

  return (
    <div className="farmer-order-detail-page">
      {/* ─── Top Minimal Navbar ─── */}
      <header className="fod-top-navbar">
        <div className="fod-container fod-navbar-inner">
          <Link to="/petani" className="fod-logo">
            <span className="logo-peh">peh</span>
            <span className="logo-tani">tani</span>
          </Link>

          <div className="fod-profile-wrap">
            <button
              type="button"
              className="fod-profile-chip"
              onClick={() => setShowProfileMenu((prev) => !prev)}
            >
              <span className="fod-username">{farmerName}</span>
              <span className="fod-avatar-icon" aria-hidden="true">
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
              <div className="fod-profile-dropdown">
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
      <main className="fod-main">
        <div className="fod-container fod-content-wrap">
          <button type="button" className="fod-back-btn" onClick={handleBack}>
            <span className="fod-back-circle">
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

          <div className="fod-grid">
            {/* ─── Kolom Kiri: Detail Pemesanan, Rincian & Cara Pembayaran ─── */}
            <section className="fod-left-col">
              <span className="fod-kicker">Detail Pemesanan</span>

              <div className="fod-product-row">
                <img
                  src={order.productImg}
                  alt={order.productName}
                  className="fod-product-thumb"
                />
                <div className="fod-product-info">
                  <h1 className="fod-product-name">{order.productName}</h1>
                  <div className="fod-product-price">
                    {formatRupiah(order.unitPrice)} / kg
                  </div>
                </div>
                <span className="fod-product-qty">x{order.quantityKg} kg</span>
              </div>

              <div className="fod-section-block">
                <h2 className="fod-section-title">Rincian Pembayaran</h2>

                <div className="fod-kv-list">
                  <div className="fod-kv-row">
                    <span>Subtotal untuk Produk</span>
                    <span>{formatRupiah(order.productSubtotal)}</span>
                  </div>
                  <div className="fod-kv-row">
                    <span>Subtotal Pengiriman</span>
                    <span>{formatRupiah(order.shippingFee)}</span>
                  </div>
                  <div className="fod-kv-row">
                    <span>Biaya Penanganan</span>
                    <span>{formatRupiah(order.handlingFee)}</span>
                  </div>
                  <div className="fod-kv-row fod-total-row">
                    <span>Total Pembayaran</span>
                    <span>{formatRupiah(order.totalPayment)}</span>
                  </div>
                </div>
              </div>

              <div className="fod-section-block">
                <h2 className="fod-section-title">Cara Pembayaran</h2>

                <div className="fod-kv-list">
                  <div className="fod-kv-row">
                    <span>Metode Pembayaran</span>
                    <span>{order.payment.method}</span>
                  </div>
                  <div className="fod-kv-row">
                    <span>Nomor Pembayaran</span>
                    <span>{order.payment.paymentNumber}</span>
                  </div>
                  <div className="fod-kv-row">
                    <span>No Rekening</span>
                    <span>{order.payment.accountNumber}</span>
                  </div>
                  <div className="fod-kv-row">
                    <span>Nama Bank</span>
                    <span>{order.payment.bankName}</span>
                  </div>
                  <div className="fod-kv-row">
                    <span>Nama Pemilik</span>
                    <span>{order.payment.accountHolder}</span>
                  </div>
                </div>
              </div>
            </section>

            {/* ─── Kolom Kanan: Status, Informasi Pengiriman & Tombol Konfirmasi ─── */}
            <section className="fod-right-col">
              <div className="fod-status-wrap">
                <span
                  className={`fod-status-pill ${
                    isConfirmed ? 'status-confirmed' : 'status-waiting'
                  }`}
                >
                  {isConfirmed ? 'Pesanan Dikonfirmasi' : order.status}
                </span>
              </div>

              <div className="fod-section-block">
                <h2 className="fod-section-title">Informasi Pengiriman</h2>

                <div className="fod-kv-list fod-shipping-list">
                  <div className="fod-kv-row">
                    <span>No Hp</span>
                    <span>{order.shipping.phone}</span>
                  </div>
                  <div className="fod-kv-row">
                    <span>Nama Penerima</span>
                    <span>{order.shipping.recipientName}</span>
                  </div>
                  <div className="fod-kv-row">
                    <span>Alamat Lengkap</span>
                    <span>{order.shipping.fullAddress}</span>
                  </div>
                  <div className="fod-kv-row">
                    <span>Kota</span>
                    <span>{order.shipping.city}</span>
                  </div>
                  <div className="fod-kv-row">
                    <span>Kode Pos</span>
                    <span>{order.shipping.postalCode}</span>
                  </div>
                  <div className="fod-kv-row fod-kv-multiline">
                    <span>Catatan untuk Petani</span>
                    <span>{order.shipping.farmerNote || '-'}</span>
                  </div>
                  <div className="fod-kv-row fod-kv-multiline">
                    <span>Catatan Untuk Kurir</span>
                    <span>{order.shipping.courierNote || '-'}</span>
                  </div>
                </div>
              </div>

              {confirmSuccess && (
                <div className="fod-confirm-alert">{confirmSuccess}</div>
              )}

              <button
                type="button"
                className="btn-fod-confirm"
                onClick={handleConfirmOrder}
                disabled={isConfirmed || confirming}
              >
                {isConfirmed
                  ? 'Pesanan Sudah Dikonfirmasi'
                  : confirming
                    ? 'Memproses...'
                    : 'Konfirmasi Pesanan'}
              </button>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
