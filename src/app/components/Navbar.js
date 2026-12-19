'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import AnnouncementBar from './AnnouncementBar';

export default function Navbar() {
  const { cartItemCount, wishlist } = useApp();
  const { user, logout } = useAuth();
  const [mobileActive, setMobileActive] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const pathname = usePathname();
  const router = useRouter();

  const handleHeaderSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      router.push(`/catalog?search=${encodeURIComponent(q)}`);
      setMobileActive(false);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu automatically whenever route changes
  useEffect(() => {
    setMobileActive(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is active
  useEffect(() => {
    if (mobileActive) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileActive]);

  // Close mobile menu on window resize above 1024px or ESC key press
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1024) {
        setMobileActive(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileActive(false);
      }
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  if (pathname && (
    pathname.startsWith('/admin') || 
    pathname.startsWith('/delivery') || 
    pathname.startsWith('/reset-password') || 
    pathname.startsWith('/auth') ||
    pathname.startsWith('/account') ||
    pathname.startsWith('/cart') ||
    pathname.startsWith('/product/')
  )) {
    return null;
  }

  const closeDrawer = () => {
    setMobileActive(false);
  };

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Shop Dining', href: '/catalog' },
    { label: 'Track Order', href: '/tracking' },
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <header className="site-header">
      {/* Top Announcement Bar */}
      <AnnouncementBar />

      {/* Mobile Nav Overlay Backdrop */}
      <div 
        className={`nav-backdrop ${mobileActive ? 'active' : ''}`} 
        onClick={closeDrawer}
      />

      <nav className={`${scrolled ? 'nav-scrolled' : ''}`}>
        {/* Hamburger Menu Toggle (Mobile & Tablet) */}
        <button 
          className="menu-trigger mobile-only-btn" 
          onClick={() => setMobileActive(true)}
          aria-label="Open menu"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>

        {/* Logo Branding */}
        <Link href="/" className="logo-container" onClick={closeDrawer}>
          <div className="logo-badge-wrapper">
            <Image src="/images/logo.jpg" alt="Orient Crockeries" width={40} height={40} style={{ objectFit: 'contain' }} priority />
          </div>
          <div className="logo-text-block">
            <span className="logo-title">Orient Crockeries</span>
            <span className="logo-subtitle">EST. 1994 &bull; LUXURY DINING</span>
          </div>
        </Link>

        {/* Centered Pill Search Bar */}
        <form onSubmit={handleHeaderSearch} className="oc-header-search" role="search">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search dinner sets, cookware, woodcraft..."
            aria-label="Search products"
          />
          <button type="submit" aria-label="Search">
            <i className="fa-solid fa-magnifying-glass" style={{ fontSize: '0.8rem' }}></i>
          </button>
        </form>

        {/* Navigation Links */}
        <ul className={`nav-links ${mobileActive ? 'active' : ''}`} id="nav-links-menu">
          <li className="nav-mobile-only menu-header-container" style={{ justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid var(--oc-border)', background: 'var(--oc-cream)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className="logo-badge-wrapper" style={{ width: '38px', height: '38px', flexShrink: 0 }}>
                <Image src="/images/logo.jpg" alt="Orient Crockeries" width={38} height={38} style={{ objectFit: 'contain' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
                <span style={{ fontFamily: 'var(--font-playfair), Georgia, serif', fontWeight: 700, fontSize: '1.05rem', color: 'var(--oc-espresso)' }}>Orient Crockeries</span>
                <span style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--oc-muted)', textTransform: 'uppercase' }}>EST. 1994 &bull; LUXURY DINING</span>
              </div>
            </div>
            <button 
              className="menu-close-x-btn" 
              onClick={closeDrawer}
              aria-label="Close menu"
              style={{ width: '34px', height: '34px', borderRadius: '50%', border: '1px solid var(--oc-border)', background: '#ffffff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </li>
          
          <li>
            <Link href="/" className={`nav-item-link ${pathname === '/' ? 'active' : ''}`} onClick={closeDrawer}>Home</Link>
          </li>
          <li>
            <Link href="/#hot-deals" className="nav-item-link" onClick={closeDrawer} style={{ color: '#e11d48', fontWeight: 'bold' }}>
              🔥 Hot Deals
            </Link>
          </li>
          <li className="nav-dropdown-wrapper">
            <div className={`nav-item-link ${pathname?.startsWith('/catalog') ? 'active' : ''}`} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Link href="/catalog" onClick={closeDrawer} style={{ flex: 1 }}>Shop Dining</Link>
              <i className="fa-solid fa-chevron-down dropdown-icon"></i>
            </div>
            <ul className="nav-dropdown-menu custom-mega-dropdown">
              <li>
                <Link href="/catalog?department=Crockery+%26+Dining" onClick={closeDrawer}>
                  <i className="fa-solid fa-utensils" style={{ color: '#e67e22', width: '24px', textAlign: 'center', marginRight: '10px' }}></i>
                  <span>Fine Dining</span>
                </Link>
              </li>
              <li>
                <Link href="/catalog?department=Cookware" onClick={closeDrawer}>
                  <i className="fa-solid fa-kitchen-set" style={{ color: '#3498db', width: '24px', textAlign: 'center', marginRight: '10px' }}></i>
                  <span>Professional Cookware</span>
                </Link>
              </li>
              <li>
                <Link href="/catalog?department=Woodcraft" onClick={closeDrawer}>
                  <i className="fa-solid fa-tree" style={{ color: '#2ecc71', width: '24px', textAlign: 'center', marginRight: '10px' }}></i>
                  <span>Organic Woodcraft</span>
                </Link>
              </li>
              <li>
                <Link href="/catalog?category=Gift+Sets" onClick={closeDrawer}>
                  <i className="fa-solid fa-gift" style={{ color: '#9b59b6', width: '24px', textAlign: 'center', marginRight: '10px' }}></i>
                  <span>Bespoke Gifting</span>
                </Link>
              </li>
              <li className="nav-mobile-only" style={{ marginTop: 'auto', padding: '16px', borderTop: '1px solid var(--oc-border)', display: 'flex', flexDirection: 'column', gap: '10px', background: 'var(--oc-cream)' }}>
            <a href="tel:+918675868999" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '11px 16px', borderRadius: '999px', border: '1.5px solid var(--oc-border)', background: '#ffffff', color: 'var(--oc-espresso)', fontWeight: 700, fontSize: '0.88rem', textDecoration: 'none' }}>
              <i className="fa-solid fa-phone" style={{ color: 'var(--oc-gold-dark)' }}></i>
              <span>+91 86758 68999</span>
            </a>
            <a href="https://wa.me/+918675868999?text=Hello!%20I%20would%20like%20to%20order%20from%20Orient%20Crockeries." target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px 16px', borderRadius: '999px', background: '#15803d', color: '#ffffff', fontWeight: 700, fontSize: '0.9rem', textDecoration: 'none', boxShadow: '0 4px 12px rgba(21, 128, 61, 0.25)' }}>
              <i className="fa-brands fa-whatsapp" style={{ fontSize: '1.05rem' }}></i>
              <span>Order on WhatsApp</span>
            </a>
          </li>
        </ul>
          </li>
          <li>
            <Link href="/contact" className={`nav-item-link ${pathname === '/contact' ? 'active' : ''}`} onClick={closeDrawer}>Contact</Link>
          </li>
          <li>
            <Link href="/account" className={`nav-item-link ${pathname === '/account' ? 'active' : ''}`} onClick={closeDrawer}>My Account</Link>
          </li>
          <li className="nav-mobile-only" style={{ marginTop: 'auto', padding: '16px', borderTop: '1px solid var(--oc-border)', display: 'flex', flexDirection: 'column', gap: '10px', background: 'var(--oc-cream)' }}>
            <a href="tel:+918675868999" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '11px 16px', borderRadius: '999px', border: '1.5px solid var(--oc-border)', background: '#ffffff', color: 'var(--oc-espresso)', fontWeight: 700, fontSize: '0.88rem', textDecoration: 'none' }}>
              <i className="fa-solid fa-phone" style={{ color: 'var(--oc-gold-dark)' }}></i>
              <span>+91 86758 68999</span>
            </a>
            <a href="https://wa.me/+918675868999?text=Hello!%20I%20would%20like%20to%20order%20from%20Orient%20Crockeries." target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px 16px', borderRadius: '999px', background: '#15803d', color: '#ffffff', fontWeight: 700, fontSize: '0.9rem', textDecoration: 'none', boxShadow: '0 4px 12px rgba(21, 128, 61, 0.25)' }}>
              <i className="fa-brands fa-whatsapp" style={{ fontSize: '1.05rem' }}></i>
              <span>Order on WhatsApp</span>
            </a>
          </li>
        </ul>

        {/* Header Right Action Group */}
        <div className="nav-right-group">

          {/* User Account / Login Button Removed from Header */}

          {/* Nav Icons */}
          <div className="nav-icons">
            {/* WhatsApp Link */}
            <a 
              href="https://wa.me/+918675868999?text=Hello!%20I%20need%20some%20help%20with%20Orient%20Crockeries." 
              target="_blank" 
              rel="noopener noreferrer" 
              className="nav-icon-btn" 
              title="Chat with us on WhatsApp"
            >
              <i className="fa-brands fa-whatsapp" style={{ fontSize: '20px', color: '#25D366' }}></i>
            </a>

            {/* Wishlist Link */}
            <Link href="/catalog?wishlist=true" className="nav-icon-btn" title="Wishlist">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
              {wishlist.length > 0 && (
                <span className="badge">{wishlist.length}</span>
              )}
            </Link>

            {/* Shopping Cart Link */}
            <Link href="/cart" className="nav-icon-btn" title="Shopping Cart">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              {cartItemCount > 0 && (
                <span className="badge">{cartItemCount}</span>
              )}
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
