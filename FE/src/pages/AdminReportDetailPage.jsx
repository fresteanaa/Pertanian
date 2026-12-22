import React, { useState, useMemo } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import './AdminReportDetailPage.css';

const SAMPLE_EVIDENCE_IMG =
  'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80';

const FALLBACK_REPORT = {
  id: 'REP-001',
  date: '1 November 2024',
  title: 'Pembayaran Gagal',
  description:
    'Sudah mencoba pembayaran melalui transfer bank, tetapi status tetap tertunda meskipun dana sudah terpotong. Mohon bantuan untuk pengecekan',
  reporter: 'ramayuda',
  status: 'Menunggu Tindak Lanjut',
  response: '',
  evidenceImages: [SAMPLE_EVIDENCE_IMG, SAMPLE_EVIDENCE_IMG, SAMPLE_EVIDENCE_IMG],
};

export default function AdminReportDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [report, setReport] = useState(() => {
    if (location.state?.report) {
      return {
        ...FALLBACK_REPORT,
        ...location.state.report,
        evidenceImages:
          location.state.report.evidenceImages || FALLBACK_REPORT.evidenceImages,
      };
    }
    try {
      const saved = JSON.parse(localStorage.getItem('pehtani_admin_reports') || '[]');
      const found = id ? saved.find((r) => String(r.id) === String(id)) : saved[0];
      if (found) {
        return {
          ...FALLBACK_REPORT,
          ...found,
          evidenceImages: found.evidenceImages || FALLBACK_REPORT.evidenceImages,
        };
      }
    } catch {
      // ignore storage errors
    }
    return FALLBACK_REPORT;
  });

  const [responseDraft, setResponseDraft] = useState(report.response || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [lightboxImg, setLightboxImg] = useState(null);

  const savedUser = useMemo(() => {
    try {
      const u = localStorage.getItem('user');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  }, []);
  const adminName = savedUser?.role === 'admin' ? savedUser.name : 'admin';

  const isDone = report.status === 'Selesai';

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/admin');
    }
  };

  const persistReport = (updated) => {
    setReport(updated);
    try {
      const saved = JSON.parse(localStorage.getItem('pehtani_admin_reports') || '[]');
      const exists = saved.some((r) => String(r.id) === String(updated.id));
      const next = exists
        ? saved.map((r) => (String(r.id) === String(updated.id) ? updated : r))
        : [updated, ...saved];
      localStorage.setItem('pehtani_admin_reports', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleSaveResponse = (e) => {
    e.preventDefault();
    if (!responseDraft.trim()) return;
    const updated = {
      ...report,
      response: responseDraft.trim(),
      status: 'Selesai',
    };
    persistReport(updated);
    setSavedMsg('Tanggapan berhasil disimpan dan status diubah menjadi Selesai.');
  };

  const handleToggleStatus = () => {
    const nextStatus = isDone ? 'Menunggu Tindak Lanjut' : 'Selesai';
    persistReport({ ...report, status: nextStatus });
    setSavedMsg(`Status laporan diubah menjadi ${nextStatus}.`);
  };

  return (
    <div className="ard-page">
      {/* ─── Top Minimal Navbar ─── */}
      <header className="ard-top-navbar">
        <div className="ard-container ard-navbar-inner">
          <Link to="/admin" className="ard-logo">
            <span className="logo-peh">peh</span>
            <span className="logo-tani">tani</span>
          </Link>

          <div className="ard-search-wrap">
            <input
              type="text"
              className="ard-search-input"
              placeholder="pencarian..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Pencarian"
            />
          </div>

          <div className="ard-profile-chip">
            <span className="ard-username">{adminName}</span>
            <span className="ard-avatar-icon" aria-hidden="true">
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
      <main className="ard-main">
        <div className="ard-container ard-content-wrap">
          <button type="button" className="ard-back-btn" onClick={handleBack}>
            <span className="ard-back-circle">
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

          <div className="ard-meta-row">
            <span className="ard-date">{report.date}</span>
            <button
              type="button"
              className={`ard-status-pill ${isDone ? 'status-done' : 'status-pending'}`}
              onClick={handleToggleStatus}
              title="Klik untuk ubah status laporan"
            >
              {report.status}
            </button>
          </div>

          <h1 className="ard-title">{report.title}</h1>

          <div className="ard-block">
            <div className="ard-label">Deskripsi Laporan:</div>
            <p className="ard-desc">{report.description}</p>
          </div>

          <div className="ard-block">
            <h2 className="ard-subheading">Tanggapan</h2>
            <p className="ard-response-text">
              {report.response ? report.response : 'Belum Ditanggapi'}
            </p>

            <form className="ard-reply-form" onSubmit={handleSaveResponse}>
              <textarea
                rows={3}
                className="ard-reply-textarea"
                placeholder="Tulis tanggapan admin untuk pelaporan ini..."
                value={responseDraft}
                onChange={(e) => {
                  setResponseDraft(e.target.value);
                  if (savedMsg) setSavedMsg('');
                }}
              />
              {savedMsg && <div className="ard-saved-msg">{savedMsg}</div>}
              <button type="submit" className="btn-ard-submit">
                Kirim Tanggapan &amp; Tandai Selesai
              </button>
            </form>
          </div>

          <div className="ard-block">
            <h2 className="ard-subheading">Bukti Pelaporan</h2>
            <div className="ard-evidence-row">
              {(report.evidenceImages || []).map((src, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="ard-evidence-thumb-btn"
                  onClick={() => setLightboxImg(src)}
                >
                  <img
                    src={src}
                    alt={`Bukti pelaporan ${idx + 1}`}
                    className="ard-evidence-img"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {lightboxImg && (
        <div
          className="ard-lightbox-backdrop"
          onClick={() => setLightboxImg(null)}
        >
          <img
            src={lightboxImg}
            alt="Preview bukti pelaporan"
            className="ard-lightbox-img"
          />
        </div>
      )}
    </div>
  );
}
