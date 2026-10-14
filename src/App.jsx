import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Link, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { LogOut } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

import Home from './pages/Home';
import MainStudioHome from './pages/MainStudioHome';
import Layanan from './pages/Layanan';
import TentangKami from './pages/TentangKami';
import Karya from './pages/Karya';
import Booking from './pages/Booking';
import PackageDetail from './pages/PackageDetail';
import CustomCursor from './components/CustomCursor';
import Footer from './components/Footer';
import WhatsAppFloating from './components/WhatsAppFloating';
import ScrollToTop from './components/ScrollToTop';
import ThemeToggle from './components/ThemeToggle';
import { AuthProvider, useAuth } from './context/AuthContext';
import { STUDIO_INFO, getWhatsAppUrl } from './data/contact';
import './index.css';

// Client Layout for Public Marketing Pages
const ClientLayout = ({ children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, signOut } = useAuth();
  const isEntrancePage = location.pathname === '/';

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [isMobileMenuOpen]);

  // Direct Lenis smooth scroll initialization on mount
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    window.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.lenis = null;
      lenis.destroy();
    };
  }, []);

  const handleLogout = async () => {
    await signOut();
    setIsMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <>
      <CustomCursor />
      <ScrollToTop />
      <WhatsAppFloating />

      {/* Main Website Header (Hidden on the Entrance Landing Page) */}
      {!isEntrancePage && (
        <header className="header" style={{ borderBottom: '1px solid var(--color-header-border)' }}>
          <div className="brand">
            <Link to="/app" style={{ textDecoration: 'none', color: 'var(--color-brand-color, #8c6227)' }}>
              <span className="brand-text" style={{ color: 'var(--color-brand-color, #8c6227)' }}>{STUDIO_INFO.name}</span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <ul className="nav-links desktop-nav">
            <li><Link to="/app" className="nav-link" style={{ color: 'var(--color-nav-link, #8c6227)' }}>Home</Link></li>
            <li><Link to="/layanan" className="nav-link" style={{ color: 'var(--color-nav-link, #8c6227)' }}>Rates & Services</Link></li>
            <li><Link to="/karya" className="nav-link" style={{ color: 'var(--color-nav-link, #8c6227)' }}>Portfolio</Link></li>
            <li><Link to="/tentangkami" className="nav-link" style={{ color: 'var(--color-nav-link, #8c6227)' }}>About Us</Link></li>
          </ul>

          {/* Far Right Corner Controls: User Profile, WhatsApp CTA, Theme Toggle */}
          <div className="desktop-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {/* User Profile Badge */}
            {isAuthenticated ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.4rem 0.85rem',
                    borderRadius: '30px',
                    backgroundColor: 'var(--color-bg-secondary)',
                    border: '1px solid var(--color-border)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--color-text)',
                  }}
                >
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: '#10b981',
                      display: 'inline-block',
                    }}
                  />
                  <span>
                    {user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'User'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Keluar / Logout"
                  style={{
                    background: 'none',
                    border: '1px solid var(--color-border)',
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--color-text-secondary)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#ef4444';
                    e.currentTarget.style.borderColor = '#ef4444';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--color-text-secondary)';
                    e.currentTarget.style.borderColor = 'var(--color-border)';
                  }}
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <Link
                to="/"
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: 'var(--color-accent)',
                  textDecoration: 'none',
                  padding: '0.45rem 1rem',
                  border: '1px solid var(--color-border-hover)',
                  borderRadius: '20px',
                  backgroundColor: 'var(--color-accent-subtle)',
                }}
              >
                Entrance Gate
              </Link>
            )}

            {/* WhatsApp Booking CTA */}
            <a
              href={getWhatsAppUrl('Hello Faza Studio, I would like to inquire about studio booking and rates.')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-wa-nav"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.6rem 1.3rem',
                background: 'var(--color-wa-gradient, linear-gradient(135deg, #32e064 0%, #20be4e 50%, #159b3c 100%))',
                color: '#fff',
                textDecoration: 'none',
                borderRadius: '30px',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                fontSize: '0.8rem',
                fontWeight: 600,
                letterSpacing: '0.04em',
                boxShadow: '0 4px 18px var(--color-wa-glow, rgba(36, 215, 87, 0.45))',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 24px var(--color-wa-glow-strong, rgba(46, 230, 107, 0.65))';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 18px var(--color-wa-glow, rgba(36, 215, 87, 0.45))';
              }}
            >
              <FontAwesomeIcon icon={faWhatsapp} style={{ fontSize: '15px', color: '#fff' }} />
              Book via WhatsApp
            </a>
          </div>

          {/* Theme Toggle + Hamburger on Mobile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }} className="header-right-actions">
            <ThemeToggle />
            <div className="mobile-menu-btn" onClick={() => setIsMobileMenuOpen(true)}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-brand-color, #8c6227)" strokeWidth="2" strokeLinecap="square">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </div>
          </div>
        </header>
      )}

      {/* Full Screen Mobile Menu Overlay (Main Web) */}
      {!isEntrancePage && (
        <div 
          style={{
            position: 'fixed',
            top: 0, left: 0, width: '100%', height: '100vh',
            background: 'var(--color-bg)',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            overflowY: 'auto',
            padding: '4rem 0',
            opacity: isMobileMenuOpen ? 1 : 0,
            transform: isMobileMenuOpen ? 'translateY(0)' : 'translateY(-100%)',
            transition: 'opacity 0.4s ease, transform 0.4s ease, background-color 0.4s ease',
            pointerEvents: isMobileMenuOpen ? 'auto' : 'none',
          }}
        >
          <div 
            onClick={() => setIsMobileMenuOpen(false)}
            style={{ position: 'absolute', top: '2rem', right: '2rem', cursor: 'pointer', zIndex: 10 }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-text)" strokeWidth="2" strokeLinecap="square">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </div>
          
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1.6rem', alignItems: 'center' }}>
            <li><Link to="/app" onClick={() => setIsMobileMenuOpen(false)} style={{ ...mobileLinkStyle, color: 'var(--color-text)' }}>Home</Link></li>
            <li><Link to="/layanan" onClick={() => setIsMobileMenuOpen(false)} style={{ ...mobileLinkStyle, color: 'var(--color-text)' }}>Rates & Services</Link></li>
            <li><Link to="/karya" onClick={() => setIsMobileMenuOpen(false)} style={{ ...mobileLinkStyle, color: 'var(--color-text)' }}>Portfolio</Link></li>
            <li><Link to="/tentangkami" onClick={() => setIsMobileMenuOpen(false)} style={{ ...mobileLinkStyle, color: 'var(--color-text)' }}>About Us</Link></li>
            {isAuthenticated && (
              <li>
                <button
                  onClick={handleLogout}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#ef4444',
                    fontSize: '1.1rem',
                    cursor: 'pointer',
                    fontWeight: 600,
                  }}
                >
                  Keluar / Sign Out
                </button>
              </li>
            )}
            <li style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
              <a
                href={getWhatsAppUrl('Hello Faza Studio, I would like to inquire about studio booking and rates.')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMobileMenuOpen(false)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  background: 'var(--color-wa-gradient, linear-gradient(135deg, #32e064 0%, #20be4e 50%, #159b3c 100%))',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  color: '#fff',
                  textDecoration: 'none',
                  padding: '0.8rem 2rem',
                  borderRadius: '40px',
                  fontSize: '0.95rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  boxShadow: '0 6px 22px var(--color-wa-glow, rgba(36, 215, 87, 0.45))',
                }}
              >
                <FontAwesomeIcon icon={faWhatsapp} style={{ fontSize: '20px', color: '#fff' }} />
                Book via WhatsApp
              </a>
            </li>
          </ul>
        </div>
      )}

      <main>{children}</main>

      {/* Main Website Footer (Hidden on the Entrance Landing Page and on TentangKami) */}
      {!isEntrancePage && location.pathname !== '/tentangkami' && <Footer />}
    </>
  );
};

// Animated client routes
const ClientAnimatedRoutes = () => {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    if (window.lenis) {
      window.lenis.scrollTo(0, { immediate: true });
    }
  }, [location.pathname]);

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Gateway / Entrance Landing Page (Studio by Jawatra style with Google Login) */}
        <Route path="/" element={<Home />} />

        {/* Previous Main Studio Experience (Accessed after Login or direct navigation) */}
        <Route path="/app" element={<MainStudioHome />} />
        <Route path="/home" element={<MainStudioHome />} />

        {/* Packages & Subpages */}
        <Route path="/layanan" element={<Layanan />} />
        <Route path="/pricelist" element={<Layanan />} />
        <Route path="/paket/:id" element={<PackageDetail />} />
        <Route path="/tentangkami" element={<TentangKami />} />
        <Route path="/studio" element={<TentangKami />} />
        <Route path="/karya" element={<Karya />} />
        <Route path="/booking" element={<Booking />} />
      </Routes>
    </AnimatePresence>
  );
};

const mobileLinkStyle = {
  color: '#fff',
  textDecoration: 'none',
  fontSize: '1.4rem',
  fontFamily: 'var(--font-serif)',
  letterSpacing: '0.05em',
  display: 'block',
  transition: 'color 0.3s ease',
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <ClientLayout>
          <ClientAnimatedRoutes />
        </ClientLayout>
      </AuthProvider>
    </Router>
  );
};

export default App;
