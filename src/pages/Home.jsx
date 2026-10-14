import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import JawatraSlideshow from '../components/JawatraSlideshow';
import GoogleLoginModal, { GoogleIcon } from '../components/GoogleLoginModal';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { STUDIO_INFO, getWhatsAppUrl } from '../data/contact';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { supabase } from '../lib/supabase';
import { ArrowRight, LogOut, User } from 'lucide-react';
import '../index.css';

const InstagramIcon = ({ size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

// Curated high-resolution photography works
const DEFAULT_HERO_IMAGES = [
  {
    src: '/images/optimized/DSCF9518-1600.webp',
    alt: 'Faza Studio Creative Portrait Session',
    caption: 'PORTRAIT & FASHION VISUAL STORY',
  },
  {
    src: '/images/optimized/DSCF9527-1600.webp',
    alt: 'Warm Tone Lookbook Setup',
    caption: 'EDITORIAL & LOOKBOOK CONCEPT',
  },
  {
    src: '/images/optimized/DSCF9516-1600.webp',
    alt: 'Infinity Cyclorama Wall Space',
    caption: 'INFINITY CYCLORAMA WALL',
  },
  {
    src: '/images/optimized/DSCF9524-1600.webp',
    alt: 'Creative Direction and Styling',
    caption: 'CREATIVE DIRECTION & STYLING',
  },
  {
    src: '/images/optimized/DSCF9530-1600.webp',
    alt: 'Product Showcase and Commercial Catalog',
    caption: 'COMMERCIAL & PRODUCT CATALOG',
  },
  {
    src: '/images/optimized/DSCF9520-1600.webp',
    alt: 'Executive and LinkedIn Headshot',
    caption: 'EXECUTIVE & PERSONAL PORTRAIT',
  },
];

const SERVICE_IMAGES = [
  {
    src: '/images/optimized/DSCF9527-800.webp',
    alt: 'Portrait and Graduation Photography',
  },
  {
    src: '/images/optimized/DSCF9520-800.webp',
    alt: 'Professional Headshot Photography',
  },
  {
    src: '/images/optimized/DSCF9524-800.webp',
    alt: 'Fashion and Lookbook Production',
  },
  {
    src: '/images/optimized/DSCF9518-800.webp',
    alt: 'Couple and Family Portrait Shoot',
  },
  {
    src: '/images/optimized/DSCF9530-800.webp',
    alt: 'Product Photography Catalog',
  },
];

const STUDIO_IMAGES = [
  {
    src: '/images/optimized/DSCF9516-800.webp',
    alt: 'White Cyclorama Wall Studio Area',
  },
  {
    src: '/images/optimized/DSCF9528-800.webp',
    alt: 'Private Lounge & Hollywood Makeup Vanity',
  },
  {
    src: '/images/optimized/DSCF9515-800.webp',
    alt: 'Godox Professional Lighting Rig & Modifiers',
  },
  {
    src: '/images/optimized/DSCF9527-800.webp',
    alt: 'Warm Thematic Backdrop & Interior Sets',
  },
];

const Home = () => {
  const { user, isAuthenticated, signOut } = useAuth();
  const navigate = useNavigate();
  const [heroImages, setHeroImages] = useState(DEFAULT_HERO_IMAGES);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Optional live sync with Supabase gallery
  useEffect(() => {
    const fetchLiveGallery = async () => {
      try {
        const { data, error } = await supabase
          .from('galeri')
          .select('id, url_foto, caption, kategori')
          .eq('tampil_di_home', true)
          .order('urutan', { ascending: true });

        if (!error && data && data.length > 0) {
          const liveSlides = data
            .filter((item) => item.url_foto)
            .map((item) => ({
              src: item.url_foto,
              alt: item.caption || 'Faza Studio Work',
              caption: item.caption || item.kategori || '',
            }));

          if (liveSlides.length > 0) {
            setHeroImages(liveSlides);
          }
        }
      } catch (err) {
        console.warn('[Home] Supabase gallery note:', err);
      }
    };

    fetchLiveGallery();
  }, []);

  const handlePricelistClick = (e) => {
    e.preventDefault();
    if (isAuthenticated) {
      navigate('/layanan');
    } else {
      setIsLoginModalOpen(true);
    }
  };

  const handleStudioClick = (e) => {
    e.preventDefault();
    if (isAuthenticated) {
      navigate('/tentangkami');
    } else {
      setIsLoginModalOpen(true);
    }
  };

  return (
    <PageTransition>
      <div className="jawatra-landing-wrapper">
        {/* Dedicated Standalone Minimal Header for Entrance Gate */}
        <header
          style={{
            width: '100%',
            padding: '1.2rem 2.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-bg)',
            position: 'sticky',
            top: 0,
            zIndex: 100,
            backdropFilter: 'blur(10px)',
          }}
        >
          {/* Brand Logo */}
          <Link
            to="/"
            style={{
              textDecoration: 'none',
              color: 'var(--color-brand-color, #8c6227)',
              fontSize: '1.35rem',
              fontFamily: 'var(--font-serif)',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}
          >
            {STUDIO_INFO.name}
          </Link>

          {/* Right Header Controls: Google Login & Theme Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
            <ThemeToggle />

            {isAuthenticated ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <button
                  onClick={() => navigate('/app')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.55rem 1.2rem',
                    borderRadius: '40px',
                    backgroundColor: 'var(--color-accent)',
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: '0 3px 12px rgba(157, 117, 59, 0.35)',
                    transition: 'all 0.25s ease',
                  }}
                >
                  <span>Masuk ke Web Studio</span>
                  <ArrowRight size={15} />
                </button>
                <button
                  onClick={signOut}
                  title="Keluar"
                  style={{
                    background: 'none',
                    border: '1px solid var(--color-border)',
                    borderRadius: '50%',
                    width: '36px',
                    height: '36px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--color-text-secondary)',
                    cursor: 'pointer',
                  }}
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="btn-google-login"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  padding: '0.55rem 1.25rem',
                  borderRadius: '40px',
                  backgroundColor: 'var(--color-bg-card, #ffffff)',
                  color: 'var(--color-text, #3c4043)',
                  border: '1px solid var(--color-border, #dadce0)',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
                  transition: 'all 0.25s ease',
                }}
              >
                <GoogleIcon size={18} />
                <span>Masuk / Registrasi</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Jawatra Container */}
        <div className="jawatra-landing-container">
          {/* Authenticated Floating Quick Banner (if already logged in) */}
          {isAuthenticated && (
            <div
              style={{
                backgroundColor: 'var(--color-accent-subtle)',
                border: '1px solid var(--color-border-hover)',
                borderRadius: '12px',
                padding: '0.85rem 1.4rem',
                marginBottom: '2rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.8rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <User size={18} color="var(--color-accent)" />
                <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--color-text)' }}>
                  Selamat datang, {user?.user_metadata?.full_name || user?.email || 'Klien'}!
                </span>
              </div>
              <button
                onClick={() => navigate('/app')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  background: 'var(--color-accent)',
                  color: '#fff',
                  border: 'none',
                  padding: '0.45rem 1.1rem',
                  borderRadius: '30px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <span>Buka Tampilan Lengkap Studio</span>
                <ArrowRight size={14} />
              </button>
            </div>
          )}

          {/* 1. Centered Top Headline */}
          <h1 className="jawatra-hero-title">
            A Creative Studio that offers various photography services.
          </h1>

          {/* 2. Hero Wide Slideshow */}
          <JawatraSlideshow
            images={heroImages}
            aspectRatio="16/10"
            autoPlayInterval={5000}
            showDots={true}
          />

          {/* 3. Centered Statement Quote */}
          <p className="jawatra-statement">
            Cherish each and every moment of your life by capturing your special moments with us! A photograph to last a lifetime.
          </p>

          {/* 4. Two Columns Block: Our Services */}
          <div className="jawatra-columns-block">
            <div className="jawatra-column-text">
              <h2 className="jawatra-section-title">Our Services</h2>
              <p className="jawatra-section-desc">
                Beyond studio rentals, we also offer an array of photography services, including family portraits, couple shoots, graduation photos, professional headshots, product catalog photography, and more.
              </p>
              <button
                type="button"
                onClick={handlePricelistClick}
                className="jawatra-pill-btn"
              >
                Pricelist
              </button>
            </div>
            <div className="jawatra-column-media">
              <JawatraSlideshow
                images={SERVICE_IMAGES}
                aspectRatio="16/10"
                autoPlayInterval={5500}
                showDots={true}
              />
            </div>
          </div>

          {/* 5. Minimalist Divider Line */}
          <hr className="jawatra-divider" />

          {/* 6. Two Columns Block: Our Studio */}
          <div className="jawatra-columns-block jawatra-studio-grid">
            <div className="jawatra-column-media">
              <JawatraSlideshow
                images={STUDIO_IMAGES}
                aspectRatio="16/10"
                autoPlayInterval={6000}
                showDots={true}
              />
            </div>
            <div className="jawatra-column-text">
              <h2 className="jawatra-section-title">Our Studio</h2>
              <p className="jawatra-section-desc">
                We have unique thematic areas and curated setups — including the seamless White Cyclorama, warm portrait studio, and podcast space. We also provide professional photography equipment to assist in creating high-quality content. Additionally, a variety of studio props are available for creative set design during photo shoots.
              </p>
              <button
                type="button"
                onClick={handleStudioClick}
                className="jawatra-pill-btn"
              >
                Studio
              </button>
            </div>
          </div>

          {/* Google Login Center Callout (if not logged in) */}
          {!isAuthenticated && (
            <div
              style={{
                marginTop: '3.5rem',
                padding: '2.5rem 1.5rem',
                textAlign: 'center',
                backgroundColor: 'var(--color-bg-secondary)',
                borderRadius: '16px',
                border: '1px solid var(--color-border)',
              }}
            >
              <p
                style={{
                  fontSize: '0.78rem',
                  letterSpacing: '0.25em',
                  textTransform: 'uppercase',
                  color: 'var(--color-accent)',
                  fontWeight: 700,
                  marginBottom: '0.6rem',
                }}
              >
                FAZA STUDIO PORTAL
              </p>
              <h3
                className="font-serif"
                style={{
                  fontSize: 'clamp(1.4rem, 2.5vw, 1.8rem)',
                  fontWeight: 700,
                  color: 'var(--color-text)',
                  marginBottom: '0.8rem',
                }}
              >
                Akses Layanan Penuh &amp; Reservasi Studio
              </h3>
              <p
                style={{
                  fontSize: '0.9rem',
                  color: 'var(--color-text-secondary)',
                  maxWidth: '520px',
                  margin: '0 auto 1.8rem',
                  lineHeight: 1.6,
                }}
              >
                Masuk dengan akun Google atau daftarkan akun baru dengan verifikasi langsung tanpa perlu konfirmasi email Gmail untuk menjelajahi detail paket studio kami.
              </p>
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="btn-google-login"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 1.8rem',
                  borderRadius: '50px',
                  backgroundColor: '#ffffff',
                  color: '#3c4043',
                  border: '1px solid #dadce0',
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                  transition: 'all 0.25s ease',
                }}
              >
                <GoogleIcon size={20} />
                <span>Masuk / Buat Akun Baru</span>
              </button>
            </div>
          )}
        </div>

        {/* 7. Studio by Jawatra Authentic Dark Footer Bar (#2b2729) */}
        <footer className="jawatra-footer-bar">
          <div className="jawatra-footer-content">
            <p className="jawatra-footer-address">
              {STUDIO_INFO.address}
            </p>
            <p className="jawatra-footer-contact">
              <span>{STUDIO_INFO.email}</span>
              <span className="jawatra-footer-dot">•</span>
              <a
                href={getWhatsAppUrl('Halo Faza Studio, saya ingin bertanya tentang booking dan layanan foto.')}
                target="_blank"
                rel="noopener noreferrer"
              >
                {STUDIO_INFO.phoneFormatted}
              </a>
            </p>
            <div className="jawatra-footer-socials">
              <a
                href={STUDIO_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="jawatra-social-circle"
              >
                <InstagramIcon size={20} />
              </a>
              <a
                href={getWhatsAppUrl('Halo Faza Studio, saya ingin bertanya tentang booking studio.')}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="jawatra-social-circle"
              >
                <FontAwesomeIcon icon={faWhatsapp} style={{ fontSize: '20px' }} />
              </a>
            </div>
            <div className="jawatra-footer-copyright">
              <p>© {new Date().getFullYear()} {STUDIO_INFO.name}. All Rights Reserved.</p>
            </div>
          </div>
        </footer>

        {/* Google Authentication Modal */}
        <GoogleLoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onSuccess={() => navigate('/app')}
        />
      </div>
    </PageTransition>
  );
};

export default Home;
