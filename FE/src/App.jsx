import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Hero from './components/Hero';
import StepBar from './components/StepBar';
import FreshProduce from './components/FreshProduce';
import AboutSection from './components/AboutSection';
import StatsSection from './components/StatsSection';
import FeatureCards from './components/FeatureCards';
import Footer from './components/Footer';

import BuyerDashboardPage from './pages/BuyerDashboardPage';
import FarmerDashboardPage from './pages/FarmerDashboardPage';
import LoginPage from './pages/LoginPage';
import AboutPage from './pages/AboutPage';
import HelpContactPage from './pages/HelpContactPage';
import RegisterRolePage from './pages/RegisterRolePage';
import RegisterFarmerPage from './pages/RegisterFarmerPage';
import RegisterBuyerPage from './pages/RegisterBuyerPage';
import OtpVerificationPage from './pages/OtpVerificationPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CheckoutPage from './pages/CheckoutPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import FarmerOrderDetailPage from './pages/FarmerOrderDetailPage';
import BuyerOrderDetailPage from './pages/BuyerOrderDetailPage';
import AddProductPage from './pages/AddProductPage';
import EditProductPage from './pages/EditProductPage';
import AdminReportDetailPage from './pages/AdminReportDetailPage';
import ProfilePage from './pages/ProfilePage';
import BuyerReportsPage from './pages/BuyerReportsPage';
import BuyerReportDetailPage from './pages/BuyerReportDetailPage';

// ─── Halaman Utama Landing Page ────────────────────────────────────────────
function HomePage() {
  return (
    <>
      <Hero />
      <StepBar />
      <FreshProduce />
      <AboutSection />
      <StatsSection />
      <FeatureCards />
      <Footer />
    </>
  );
}

// ─── Aplikasi Utama dengan Routing ──────────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Halaman Landing / Beranda Publik */}
        <Route path="/" element={<HomePage />} />

        {/* Fitur Beranda Petani (Role Petani) */}
        <Route path="/petani" element={<FarmerDashboardPage />} />
        <Route path="/beranda-petani" element={<FarmerDashboardPage />} />
        <Route path="/petani/pesanan" element={<FarmerOrderDetailPage />} />
        <Route path="/petani/pesanan/:id" element={<FarmerOrderDetailPage />} />
        <Route path="/petani/tambah-produk" element={<AddProductPage />} />
        <Route path="/petani/tambah-panen" element={<AddProductPage />} />
        <Route path="/petani/produk/:id/edit" element={<EditProductPage />} />
        <Route path="/petani/edit-produk" element={<EditProductPage />} />
        <Route path="/petani/profil" element={<ProfilePage mode="farmer" />} />

        {/* Fitur Pasar & Beranda Pembeli (Role Pembeli) */}
        <Route path="/pembeli" element={<BuyerDashboardPage />} />
        <Route path="/pasar" element={<BuyerDashboardPage />} />
        <Route path="/pencarian" element={<BuyerDashboardPage />} />
        <Route path="/pesanan" element={<BuyerOrderDetailPage />} />
        <Route path="/pesanan/:id" element={<BuyerOrderDetailPage />} />
        <Route path="/profil" element={<ProfilePage mode="buyer" />} />
        <Route path="/pembeli/profil" element={<ProfilePage mode="buyer" />} />
        <Route path="/pelaporan" element={<BuyerReportsPage />} />
        <Route path="/pelaporan/:id" element={<BuyerReportDetailPage />} />

        {/* Halaman Detail Produk */}
        <Route path="/produk/:id" element={<ProductDetailPage />} />

        {/* Halaman Pemesanan / Checkout */}
        <Route path="/pemesanan" element={<CheckoutPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />

        {/* Halaman Login / Masuk */}
        <Route path="/masuk" element={<LoginPage />} />

        {/* Halaman Lupa Kata Sandi */}
        <Route path="/lupa-kata-sandi" element={<ForgotPasswordPage />} />

        {/* Halaman Pilih Role Pendaftaran */}
        <Route path="/daftar" element={<RegisterRolePage />} />

        {/* Halaman Pendaftaran Petani */}
        <Route path="/daftar/petani" element={<RegisterFarmerPage />} />

        {/* Halaman Pendaftaran Pembeli */}
        <Route path="/daftar/pembeli" element={<RegisterBuyerPage />} />

        {/* Halaman Verifikasi OTP */}
        <Route path="/verifikasi-otp" element={<OtpVerificationPage />} />

        {/* Halaman Tentang Kami */}
        <Route path="/tentang" element={<AboutPage />} />

        {/* Halaman Bantuan & Kontak / Pelaporan */}
        <Route path="/bantuan" element={<HelpContactPage />} />

        {/* Halaman Kebijakan Privasi */}
        <Route path="/kebijakan-privasi" element={<PrivacyPolicyPage />} />

        {/* Halaman Syarat dan Ketentuan */}
        <Route path="/syarat-ketentuan" element={<TermsPage />} />

        {/* Halaman Admin (Daftar Pelaporan & Daftar Pengguna) */}
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/pelaporan" element={<AdminDashboardPage />} />
        <Route path="/admin/pelaporan/:id" element={<AdminReportDetailPage />} />
        <Route path="/admin/pengguna" element={<AdminDashboardPage />} />
        <Route path="/admin/pengguna/:id" element={<ProfilePage mode="admin-user" />} />
      </Routes>
    </BrowserRouter>
  );
}
