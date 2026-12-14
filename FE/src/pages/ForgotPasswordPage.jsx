import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../services/api';
import './ForgotPasswordPage.css';

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('Email atau Nomor HP wajib diisi.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await authApi.forgotPassword({ identifier: identifier.trim() });
      setSuccessMessage(res.message);
    } catch (err) {
      setError(err.message || 'Gagal memproses permintaan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">
      <header className="forgot-navbar">
        <Link to="/" className="forgot-logo">
          <span className="logo-peh">peh</span>
          <span className="logo-tani">tani</span>
        </Link>
      </header>

      <main className="forgot-main">
        <div className="forgot-heading">
          <h1>Lupa Kata Sandi</h1>
          <p>Masukkan Email atau Nomor HP akun Anda untuk menerima instruksi pemulihan.</p>
        </div>

        <div className="forgot-card">
          <form onSubmit={handleSubmit} noValidate>
            {error && <div className="forgot-alert forgot-alert-error">{error}</div>}
            {successMessage && <div className="forgot-alert forgot-alert-success">{successMessage}</div>}

            <div className="forgot-field">
              <label htmlFor="identifier">Email atau Nomor HP :</label>
              <input
                id="identifier"
                type="text"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (error) setError('');
                }}
                placeholder="contoh@email.com atau 08123456789"
              />
            </div>

            <div className="forgot-divider" />

            <div className="forgot-actions">
              <Link to="/masuk" className="forgot-back-link">
                &larr; Kembali ke Masuk
              </Link>
              <button type="submit" className="btn-forgot-submit" disabled={loading}>
                {loading ? 'Mengirim...' : 'Kirim Instruksi →'}
              </button>
            </div>
          </form>
        </div>
      </main>

      <footer className="forgot-footer">
        <div className="forgot-footer-inner">
          <span>@2026, PEHTANI</span>
          <div className="forgot-footer-links">
            <Link to="/kebijakan-privasi">Kebijakan Privasi</Link>
            <Link to="/syarat-ketentuan">Syarat dan Ketentuan</Link>
            <Link to="/bantuan">Bantuan &amp; Kontak</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
