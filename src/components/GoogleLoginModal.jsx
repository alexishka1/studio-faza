import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const GoogleIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

const PRESET_ACCOUNTS = [
  {
    name: 'Dewa DP',
    email: 'dewadp08@gmail.com',
  },
  {
    name: 'Klien Faza Studio',
    email: 'client.faza@gmail.com',
  },
];

const GoogleLoginModal = ({ isOpen, onClose, onSuccess }) => {
  const { loginWithEmail, registerWithEmail, loginWithGoogleAccount } = useAuth();
  const navigate = useNavigate();

  // Tab State: 'login' | 'register'
  const [activeTab, setActiveTab] = useState('login');

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // Google quick selector state
  const [showGoogleList, setShowGoogleList] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');
  const [showCustomGoogle, setShowCustomGoogle] = useState(false);

  // Status & feedback
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  // Handle direct Google preset
  const handleSelectGooglePreset = async (account) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await loginWithGoogleAccount(account.email, account.name);
      if (res.success) {
        setSuccessMsg(`Berhasil masuk sebagai ${account.name}`);
        setTimeout(() => {
          if (onSuccess) onSuccess(res.user);
          onClose();
          navigate('/app');
        }, 400);
      } else {
        setErrorMsg(res.error || 'Gagal masuk dengan Google.');
      }
    } catch (err) {
      setErrorMsg('Terjadi kendala saat menghubungkan akun Google.');
    } finally {
      setLoading(false);
    }
  };

  // Handle custom Google account
  const handleCustomGoogleSubmit = async (e) => {
    e.preventDefault();
    if (!customGoogleEmail.trim()) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const targetName = customGoogleName.trim() || customGoogleEmail.split('@')[0];
      const res = await loginWithGoogleAccount(customGoogleEmail.trim(), targetName);
      if (res.success) {
        setSuccessMsg(`Berhasil masuk sebagai ${targetName}`);
        setTimeout(() => {
          if (onSuccess) onSuccess(res.user);
          onClose();
          navigate('/app');
        }, 400);
      } else {
        setErrorMsg(res.error || 'Gagal masuk dengan Google.');
      }
    } catch (err) {
      setErrorMsg('Terjadi kendala saat menghubungkan akun Google.');
    } finally {
      setLoading(false);
    }
  };

  // Handle standard email login
  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await loginWithEmail(loginEmail, loginPassword);
      if (res.success) {
        setSuccessMsg('Login berhasil. Mengalihkan ke studio...');
        setTimeout(() => {
          if (onSuccess) onSuccess(res.user);
          onClose();
          navigate('/app');
        }, 400);
      } else {
        setErrorMsg(res.error);
      }
    } catch (err) {
      setErrorMsg('Gagal melakukan login. Silakan periksa kembali email dan kata sandi Anda.');
    } finally {
      setLoading(false);
    }
  };

  // Handle instant registration (no Gmail verification check)
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await registerWithEmail({
        name: regName,
        email: regEmail,
        password: regPassword,
        phone: regPhone,
      });

      if (res.success) {
        setSuccessMsg('Registrasi berhasil. Akun langsung aktif.');
        setTimeout(() => {
          if (onSuccess) onSuccess(res.user);
          onClose();
          navigate('/app');
        }, 500);
      } else {
        setErrorMsg(res.error);
      }
    } catch (err) {
      setErrorMsg('Terjadi kendala saat registrasi. Silakan coba kembali.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        backgroundColor: 'rgba(18, 16, 14, 0.72)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.2rem',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '430px',
          backgroundColor: 'var(--color-bg-card, #ffffff)',
          color: 'var(--color-text, #1a1714)',
          borderRadius: '16px',
          border: '1px solid var(--color-border)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.28)',
          padding: '2.2rem 2rem',
          position: 'relative',
          fontFamily: 'var(--font-sans)',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Minimal Close Button */}
        <button
          onClick={onClose}
          type="button"
          style={{
            position: 'absolute',
            top: '1.2rem',
            right: '1.2rem',
            background: 'none',
            border: 'none',
            color: 'var(--color-text-secondary)',
            cursor: 'pointer',
            fontSize: '1.4rem',
            lineHeight: 1,
            padding: '4px 8px',
            borderRadius: '6px',
          }}
          aria-label="Tutup"
        >
          &times;
        </button>

        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.6rem' }}>
          <p
            style={{
              fontSize: '0.72rem',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: 'var(--color-text-muted)',
              margin: '0 0 0.4rem',
              fontWeight: 600,
            }}
          >
            FAZA STUDIO
          </p>
          <h2
            className="font-serif"
            style={{
              fontSize: '1.45rem',
              fontWeight: 700,
              color: 'var(--color-text)',
              margin: 0,
              letterSpacing: '-0.01em',
            }}
          >
            {activeTab === 'login' ? 'Masuk ke Studio' : 'Daftar Akun Baru'}
          </h2>
          <p
            style={{
              fontSize: '0.84rem',
              color: 'var(--color-text-secondary)',
              margin: '0.4rem 0 0',
              lineHeight: 1.5,
            }}
          >
            {activeTab === 'login'
              ? 'Akses reservasi dan detail layanan fotografi studio.'
              : 'Verifikasi instan tanpa perlu konfirmasi email masuk.'}
          </p>
        </div>

        {/* Clean Segmented Tabs */}
        <div
          style={{
            display: 'flex',
            borderBottom: '1px solid var(--color-border)',
            marginBottom: '1.5rem',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setActiveTab('login');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            style={{
              flex: 1,
              padding: '0.65rem 0',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'login' ? '2px solid var(--color-accent, #8c6227)' : '2px solid transparent',
              color: activeTab === 'login' ? 'var(--color-accent, #8c6227)' : 'var(--color-text-secondary)',
              fontWeight: activeTab === 'login' ? 700 : 500,
              fontSize: '0.88rem',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('register');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            style={{
              flex: 1,
              padding: '0.65rem 0',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'register' ? '2px solid var(--color-accent, #8c6227)' : '2px solid transparent',
              color: activeTab === 'register' ? 'var(--color-accent, #8c6227)' : 'var(--color-text-secondary)',
              fontWeight: activeTab === 'register' ? 700 : 500,
              fontSize: '0.88rem',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            Daftar
          </button>
        </div>

        {/* Feedback Messages */}
        {successMsg && (
          <div
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              backgroundColor: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#065f46',
              fontSize: '0.83rem',
              marginBottom: '1.2rem',
              textAlign: 'center',
              fontWeight: 500,
            }}
          >
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              color: '#991b1b',
              fontSize: '0.83rem',
              marginBottom: '1.2rem',
              lineHeight: 1.4,
              textAlign: 'center',
            }}
          >
            {errorMsg}
          </div>
        )}

        {/* ─── TAB 1: MASUK (LOGIN) ─── */}
        {activeTab === 'login' && (
          <div>
            {/* Google Authentication Button */}
            <div style={{ marginBottom: '1.3rem' }}>
              <button
                type="button"
                onClick={() => setShowGoogleList(!showGoogleList)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  borderRadius: '8px',
                  backgroundColor: 'var(--color-bg)',
                  color: 'var(--color-text)',
                  border: '1px solid var(--color-border)',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'background-color 0.2s ease',
                }}
              >
                <GoogleIcon size={18} />
                <span>Lanjutkan dengan Google</span>
              </button>

              {/* Minimal Google Account Dropdown */}
              {showGoogleList && (
                <div
                  style={{
                    marginTop: '0.6rem',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                    padding: '0.5rem',
                    backgroundColor: 'var(--color-bg-secondary)',
                  }}
                >
                  <p
                    style={{
                      margin: '0.2rem 0.5rem 0.4rem',
                      fontSize: '0.74rem',
                      color: 'var(--color-text-secondary)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Pilih akun Google:
                  </p>
                  {PRESET_ACCOUNTS.map((acc, i) => (
                    <div
                      key={i}
                      onClick={() => handleSelectGooglePreset(acc)}
                      style={{
                        padding: '0.55rem 0.75rem',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        transition: 'background-color 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-bg-card)')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-text)' }}>
                        {acc.name}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--color-text-secondary)' }}>
                        {acc.email}
                      </div>
                    </div>
                  ))}

                  <div
                    onClick={() => setShowCustomGoogle(!showCustomGoogle)}
                    style={{
                      padding: '0.55rem 0.75rem',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      borderTop: '1px solid var(--color-border)',
                      marginTop: '0.3rem',
                      fontSize: '0.8rem',
                      color: 'var(--color-accent, #8c6227)',
                      fontWeight: 600,
                    }}
                  >
                    Gunakan akun Google lain...
                  </div>

                  {showCustomGoogle && (
                    <form onSubmit={handleCustomGoogleSubmit} style={{ marginTop: '0.5rem', padding: '0.5rem' }}>
                      <input
                        type="email"
                        placeholder="alamat@gmail.com"
                        value={customGoogleEmail}
                        onChange={(e) => setCustomGoogleEmail(e.target.value)}
                        required
                        style={{
                          width: '100%',
                          padding: '0.55rem 0.75rem',
                          borderRadius: '6px',
                          border: '1px solid var(--color-border)',
                          backgroundColor: 'var(--color-bg)',
                          color: 'var(--color-text)',
                          fontSize: '0.82rem',
                          outline: 'none',
                          marginBottom: '0.4rem',
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Nama tampilan (opsional)"
                        value={customGoogleName}
                        onChange={(e) => setCustomGoogleName(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.55rem 0.75rem',
                          borderRadius: '6px',
                          border: '1px solid var(--color-border)',
                          backgroundColor: 'var(--color-bg)',
                          color: 'var(--color-text)',
                          fontSize: '0.82rem',
                          outline: 'none',
                          marginBottom: '0.5rem',
                        }}
                      />
                      <button
                        type="submit"
                        disabled={loading}
                        style={{
                          width: '100%',
                          padding: '0.5rem',
                          borderRadius: '6px',
                          backgroundColor: 'var(--color-accent, #8c6227)',
                          color: '#ffffff',
                          border: 'none',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Masuk dengan Akun Ini
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>

            {/* Subtle Divider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '1.2rem 0' }}>
              <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--color-border)' }} />
              <span
                style={{
                  fontSize: '0.72rem',
                  color: 'var(--color-text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                }}
              >
                atau email
              </span>
              <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--color-border)' }} />
            </div>

            {/* Email & Password Form */}
            <form onSubmit={handleEmailLogin}>
              <div style={{ marginBottom: '0.9rem' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--color-text)',
                    marginBottom: '0.35rem',
                  }}
                >
                  Email
                </label>
                <input
                  type="email"
                  placeholder="nama@email.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.7rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-bg)',
                    color: 'var(--color-text)',
                    fontSize: '0.88rem',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ marginBottom: '1.3rem' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--color-text)',
                    marginBottom: '0.35rem',
                  }}
                >
                  Kata Sandi
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.7rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-bg)',
                    color: 'var(--color-text)',
                    fontSize: '0.88rem',
                    outline: 'none',
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  backgroundColor: 'var(--color-accent, #8c6227)',
                  color: '#ffffff',
                  border: 'none',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  cursor: loading ? 'wait' : 'pointer',
                  transition: 'opacity 0.2s ease',
                }}
              >
                {loading ? 'Memproses...' : 'Masuk'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '1.2rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                Belum punya akun?{' '}
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('register');
                  setErrorMsg('');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-accent, #8c6227)',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                Daftar sekarang
              </button>
            </div>
          </div>
        )}

        {/* ─── TAB 2: DAFTAR (REGISTRASI INSTAN) ─── */}
        {activeTab === 'register' && (
          <div>
            <form onSubmit={handleRegisterSubmit}>
              <div style={{ marginBottom: '0.85rem' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--color-text)',
                    marginBottom: '0.35rem',
                  }}
                >
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Budi Santoso"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.7rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-bg)',
                    color: 'var(--color-text)',
                    fontSize: '0.88rem',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ marginBottom: '0.85rem' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--color-text)',
                    marginBottom: '0.35rem',
                  }}
                >
                  Email
                </label>
                <input
                  type="email"
                  placeholder="nama@email.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.7rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-bg)',
                    color: 'var(--color-text)',
                    fontSize: '0.88rem',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ marginBottom: '0.85rem' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--color-text)',
                    marginBottom: '0.35rem',
                  }}
                >
                  Nomor WhatsApp (Opsional)
                </label>
                <input
                  type="tel"
                  placeholder="08123456789"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.7rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-bg)',
                    color: 'var(--color-text)',
                    fontSize: '0.88rem',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--color-text)',
                    marginBottom: '0.35rem',
                  }}
                >
                  Kata Sandi
                </label>
                <input
                  type="password"
                  placeholder="Minimal 6 karakter"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                  minLength={6}
                  style={{
                    width: '100%',
                    padding: '0.7rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-bg)',
                    color: 'var(--color-text)',
                    fontSize: '0.88rem',
                    outline: 'none',
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  backgroundColor: 'var(--color-accent, #8c6227)',
                  color: '#ffffff',
                  border: 'none',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  cursor: loading ? 'wait' : 'pointer',
                  transition: 'opacity 0.2s ease',
                }}
              >
                {loading ? 'Mendaftarkan...' : 'Daftar dan Masuk'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '1.2rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                Sudah memiliki akun?{' '}
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('login');
                  setErrorMsg('');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-accent, #8c6227)',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                Masuk di sini
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GoogleLoginModal;
