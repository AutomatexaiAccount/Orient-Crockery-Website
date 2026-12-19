'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();

  if (pathname && (pathname.startsWith('/admin') || pathname.startsWith('/delivery') || pathname.startsWith('/reset-password') || pathname.startsWith('/auth/verify'))) {
    return null;
  }

  return (
    <footer className="luxury-footer">
      <div className="footer-top-accent"></div>
      

      <div className="footer-container" style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
        <div
          className="footer-grid luxury-footer-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '40px',
            alignItems: 'start',
            paddingTop: '12px',
            paddingBottom: '44px'
          }}
        >
          {/* Column 1: Brand */}
          <div className="footer-brand-col" style={{ maxWidth: '320px' }}>
            <div className="footer-logo-container" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
              <Image
                src="/images/logo.jpg"
                alt="Orient Crockeries Logo"
                width={58}
                height={58}
                style={{ objectFit: 'contain', borderRadius: '8px', border: '1px solid rgba(212,175,55,0.35)' }}
              />
              <div>
                <span className="footer-logo" style={{ fontSize: '1.45rem', letterSpacing: '1.5px', whiteSpace: 'nowrap', display: 'block' }}>
                  Orient Crockeries
                </span>
                <span style={{ fontSize: '0.68rem', letterSpacing: '2px', color: '#d4af37', textTransform: 'uppercase', fontWeight: 600 }}>
                  Est. 1994 • Luxury Dining
                </span>
              </div>
            </div>
            <p className="footer-brand-desc" style={{ lineHeight: 1.7, marginBottom: '20px', color: 'rgba(255,248,238,0.75)', fontSize: '0.9rem' }}>
              Curating and crafting the world&apos;s finest dinnerware, professional cookware, and organic acacia woodcraft for five-star hospitality and exquisite homes since 1994.
            </p>
            <div className="footer-socials" style={{ display: 'flex', gap: '10px' }}>
              <a href="#" className="social-icon" aria-label="Instagram">
                <i className="fa-brands fa-instagram"></i>
              </a>
              <a href="#" className="social-icon" aria-label="Facebook">
                <i className="fa-brands fa-facebook-f"></i>
              </a>
              <a href="#" className="social-icon" aria-label="Pinterest">
                <i className="fa-brands fa-pinterest-p"></i>
              </a>
              <a href="#" className="social-icon" aria-label="YouTube">
                <i className="fa-brands fa-youtube"></i>
              </a>
            </div>
          </div>

          {/* Column 2: Collections */}
          <div className="footer-nav-col">
            <h4 className="footer-heading" style={{ color: '#d4af37', letterSpacing: '2px', marginBottom: '18px' }}>
              Collections
            </h4>
            <ul className="footer-links" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <li><Link href="/catalog?department=Crockery+%26+Dining">Fine Dining</Link></li>
              <li><Link href="/catalog?department=Cookware">Professional Cookware</Link></li>
              <li><Link href="/catalog?department=Woodcraft">Organic Woodcraft</Link></li>
              <li><Link href="/catalog?category=Gift+Sets">Bespoke Gifting</Link></li>
            </ul>
          </div>

          {/* Column 3: Support & Legal */}
          <div className="footer-nav-col">
            <h4 className="footer-heading" style={{ color: '#d4af37', letterSpacing: '2px', marginBottom: '18px' }}>
              Support & Legal
            </h4>
            <ul className="footer-links" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <li><Link href="/contact">Contact Us</Link></li>
              <li><Link href="/about">About Us</Link></li>
              <li><Link href="/terms">Terms & Conditions</Link></li>
              <li><Link href="/privacy">Privacy Policy</Link></li>
              <li><Link href="/refund">Cancellation & Refund Policy</Link></li>
              <li><Link href="/shipping">Shipping & Delivery Policy</Link></li>
            </ul>
          </div>

          {/* Column 4: Store Promise & Quick Contact */}
          <div className="footer-nav-col">
            <h4 className="footer-heading" style={{ color: '#d4af37', letterSpacing: '2px', marginBottom: '18px' }}>
              Why Orient
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', color: 'rgba(255,248,238,0.8)', fontSize: '0.88rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <i className="fa-solid fa-truck-fast" style={{ color: '#d4af37', width: '16px' }}></i>
                <span>Safe Pan-India Packaging</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <i className="fa-solid fa-shield-halved" style={{ color: '#d4af37', width: '16px' }}></i>
                <span>100% Secure Razorpay Checkout</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <i className="fa-solid fa-award" style={{ color: '#d4af37', width: '16px' }}></i>
                <span>Trusted Hospitality Quality</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <i className="fa-solid fa-gift" style={{ color: '#d4af37', width: '16px' }}></i>
                <span>Luxury Gift Wrapping & Hampers</span>
              </div>
            </div>
            <Link
              href="/contact"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                marginTop: '20px',
                padding: '10px 18px',
                borderRadius: '8px',
                border: '1px solid rgba(212,175,55,0.55)',
                background: 'rgba(212,175,55,0.1)',
                color: '#f5df94',
                fontSize: '0.82rem',
                fontWeight: 600,
                textDecoration: 'none',
                letterSpacing: '0.5px'
              }}
            >
              <i className="fa-solid fa-headset"></i>
              <span>Get in Touch</span>
            </Link>
          </div>
        </div>

        <div
          className="footer-bottom-bar"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
            paddingTop: '22px',
            borderTop: '1px solid rgba(212,175,55,0.2)'
          }}
        >
          <div className="footer-bottom-links" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <Link href="/terms">Terms & Conditions</Link>
            <Link href="/privacy">Privacy Policy</Link>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {['UPI', 'VISA', 'Mastercard', 'Razorpay'].map((label) => (
              <span
                key={label}
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 600,
                  letterSpacing: '0.5px',
                  color: 'rgba(255,248,238,0.8)',
                  border: '1px solid rgba(255,248,238,0.2)',
                  borderRadius: '4px',
                  padding: '3px 8px',
                  background: 'rgba(255,255,255,0.04)'
                }}
              >
                {label}
              </span>
            ))}
          </div>

          <div className="footer-copyright">
            &copy; {new Date().getFullYear()} Orient Crockeries. Developed by <span>Digify Soft Solutions</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
