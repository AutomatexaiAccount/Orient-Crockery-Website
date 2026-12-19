"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useApp } from "./context/AppContext";
import { getImageStyle } from "./utils/imageUtils";
import { supabase } from "../supabase";

import HeroCarousel from "./components/HeroCarousel";

const getValidImageUrl = (src) => {
  if (!src || typeof src !== 'string') return "/images/acacia_wood_casserole.png";
  const trimmed = src.trim();
  if (!trimmed) return "/images/acacia_wood_casserole.png";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("/")) {
    return trimmed;
  }
  return `/${trimmed}`;
};

export default function Home() {
  const { products, addToCart, wishlist, toggleWishlist, isInWishlist } = useApp();
  const router = useRouter();
  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [hoveredHotspot, setHoveredHotspot] = useState(null);
  const [collections, setCollections] = useState([]);

  useEffect(() => {
    const fetchCollections = async () => {
      const { data, error } = await supabase.from('homepage_collections').select('*').order('sort_order', { ascending: true });
      if (!error && data) {
        setCollections(data);
      }
    };
    fetchCollections();
  }, []);

  // Filter 4 featured products to display on home page
  const featuredProducts = products
    .filter(p => [1, 7, 11, 13, 107].includes(p.id) || p.rating >= 4.8)
    .slice(0, 4);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleAddToCart = (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (addToCart(product, 1)) {
      triggerToast(`Added ${product.name} to Cart`);
    }
  };

  const handleToggleWishlist = (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (toggleWishlist(product)) {
      const inWish = wishlist.some(item => item.id === product.id);
      triggerToast(inWish ? `Removed ${product.name} from Wishlist` : `Saved ${product.name} to Wishlist`);
    }
  };

  const handleShare = async (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/product/${product.id}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: `Check out ${product.name} on Orient Crockeries!`,
          url: shareUrl,
        });
      } catch (err) {
        console.error("Share failed:", err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        triggerToast("Link copied to clipboard!");
      } catch (err) {
        console.error("Failed to copy:", err);
      }
    }
  };

  return (
    <main style={{ marginTop: "60px" }}>
      <HeroCarousel />

      {/* Trust Strip */}
      <section className="section" style={{ padding: "2.5rem 6%", borderBottom: "1px solid var(--border)", backgroundColor: "#FFFFFF" }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1.75rem",
          textAlign: "center",
          maxWidth: "1200px",
          margin: "0 auto"
        }}>
          <div>
            <i className="fa-solid fa-truck-fast" style={{ fontSize: "1.6rem", color: "var(--primary)", marginBottom: "0.75rem" }}></i>
            <h4 style={{ fontFamily: "var(--font-serif)", fontSize: "1.15rem", marginBottom: "0.35rem" }}>Free Shipping</h4>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Safe doorstep delivery with fragile care</p>
          </div>
          <div>
            <i className="fa-solid fa-shield-halved" style={{ fontSize: "1.6rem", color: "var(--primary)", marginBottom: "0.75rem" }}></i>
            <h4 style={{ fontFamily: "var(--font-serif)", fontSize: "1.15rem", marginBottom: "0.35rem" }}>Secure Payment</h4>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>100% protected &amp; encrypted checkout</p>
          </div>
          <div>
            <i className="fa-solid fa-rotate-left" style={{ fontSize: "1.6rem", color: "var(--primary)", marginBottom: "0.75rem" }}></i>
            <h4 style={{ fontFamily: "var(--font-serif)", fontSize: "1.15rem", marginBottom: "0.35rem" }}>Easy Returns</h4>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Hassle-free replacement for transit damage</p>
          </div>
          <div>
            <i className="fa-solid fa-building" style={{ fontSize: "1.6rem", color: "var(--primary)", marginBottom: "0.75rem" }}></i>
            <h4 style={{ fontFamily: "var(--font-serif)", fontSize: "1.15rem", marginBottom: "0.35rem" }}>Bulk &amp; Corporate Orders</h4>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Custom gifting &amp; hospitality solutions</p>
          </div>
        </div>
      </section>

      {/* Hot Deals Showcase */}
      {products.some(p => p.is_hot_deal) && (
        <section id="hot-deals" className="section" style={{ 
          background: "#EFE6D8", 
          borderTop: "1px solid var(--border)",
          borderBottom: "1px solid var(--border)",
          paddingTop: "3.5rem",
          paddingBottom: "3.5rem"
        }}>
          <div className="section-header">
            <p className="section-subtitle" style={{ color: "var(--sale)", fontWeight: "700", letterSpacing: "2px" }}>EXCLUSIVE FLASH SALE</p>
            <h2 className="section-title" style={{ color: "var(--text)" }}>Today&apos;s Hot Deals</h2>
          </div>
          <div className="product-grid">
            {products.filter(p => p.is_hot_deal).slice(0, 8).map((product) => {
              const inWish = isInWishlist(product.id);
              return (
                <div 
                  key={product.id} 
                  className="product-card" 
                  onClick={() => router.push(`/product/${product.id}`)}
                  style={{ 
                    cursor: "pointer", 
                    border: "2px solid #fb7185",
                    boxShadow: "0 15px 30px -5px rgba(225, 29, 72, 0.2)",
                    backgroundColor: "#fff"
                  }}
                >
                  <div className="product-img-wrapper">
                    {(product.stock <= 0 || product.stockStatus === 'Out of Stock') && <span className="product-badge out-stock">Out of Stock</span>}
                    {product.stock > 0 && product.stockStatus !== 'Out of Stock' && <span className="product-badge" style={{ backgroundColor: "#ef4444" }}>🔥 Hot Deal</span>}
                    <Image 
                      src={getValidImageUrl(product.image)} 
                      alt={product.name} 
                      fill 
                      sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                      className="product-image" 
                      style={getImageStyle(product, product.image, 'cover')}
                    />
                    <button 
                      className={`wishlist-btn ${inWish ? "active" : ""}`}
                      onClick={(e) => handleToggleWishlist(product, e)}
                      aria-label="Toggle Wishlist"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill={inWish ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                      </svg>
                    </button>
                    <button 
                      className="share-btn"
                      onClick={(e) => handleShare(product, e)}
                      aria-label="Share Product"
                    >
                      <i className="fa-solid fa-share-nodes"></i>
                    </button>
                  </div>
                  <div className="product-info">
                    <span className="product-category">{product.category}</span>
                    <h3 className="product-title">{product.name}</h3>
                    <div className="product-price-row">
                      <div className="product-price" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        ₹{product.price.toFixed(2)}
                        {product.mrp && product.mrp > product.price && (
                          <>
                            <span style={{ fontSize: "0.85rem", color: "#94a3b8", textDecoration: "line-through", fontWeight: "500" }}>₹{product.mrp.toFixed(2)}</span>
                            <span style={{ backgroundColor: "#ef4444", color: "#fff", padding: "2px 6px", borderRadius: "4px", fontSize: "0.7rem", fontWeight: "bold" }}>
                              {Math.round(((product.mrp - product.price) / product.mrp) * 100)}% OFF
                            </span>
                          </>
                        )}
                      </div>
                      <button 
                        className="product-action-btn"
                        style={{ backgroundColor: "#e11d48", color: "#fff", padding: "8px 16px", borderRadius: "6px", border: "none" }}
                        onClick={(e) => handleAddToCart(product, e)}
                        disabled={product.stock <= 0 || product.stockStatus === 'Out of Stock'}
                      >
                        {(product.stock <= 0 || product.stockStatus === 'Out of Stock') ? "Unavailable" : "Add to Cart"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Categories Showcase (Shop by Collection) */}
      <section className="section" id="collections">
        <div className="section-header">
          <p className="section-subtitle">Curated Offerings</p>
          <h2 className="section-title">Shop by Collection</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "14px", maxWidth: "1100px", margin: "0 auto" }}>
          {(collections.length > 0 ? collections : [
            { id: 'def-1', title: 'Crockery & Dining', icon: 'fa-utensils' },
            { id: 'def-2', title: 'Cookware', icon: 'fa-fire-burner' },
            { id: 'def-3', title: 'Woodcraft', icon: 'fa-tree' },
            { id: 'def-4', title: 'Copper Tableware', icon: 'fa-mug-hot' },
          ]).map((col, idx) => {
            const icons = ['fa-utensils', 'fa-fire-burner', 'fa-tree', 'fa-mug-hot'];
            const iconClass = col.icon || icons[idx % icons.length];
            return (
              <Link
                key={col.id}
                href={`/catalog?department=${encodeURIComponent(col.title)}`}
                style={{
                  background: "#ffffff",
                  border: "1px solid var(--oc-border)",
                  borderRadius: "16px",
                  padding: "20px 16px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  gap: "10px",
                  textDecoration: "none",
                  boxShadow: "0 4px 14px rgba(28, 25, 23, 0.05)",
                  transition: "transform 0.2s ease, border-color 0.2s ease"
                }}
              >
                <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "var(--oc-gold-soft)", color: "var(--oc-gold-dark)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.25rem" }}>
                  <i className={`fa-solid ${iconClass}`}></i>
                </div>
                <h3 style={{ margin: 0, fontFamily: "var(--font-playfair), Georgia, serif", fontSize: "1.02rem", fontWeight: 700, color: "var(--oc-espresso)" }}>
                  {col.title}
                </h3>
                <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--oc-gold-dark)", letterSpacing: "0.05em", textTransform: "uppercase" }}>
                  Discover &rarr;
                </span>
              </Link>
            );
          })}
        </div>
      </section>



      {/* Brand Heritage / Story */}
      <section className="section section-alt brand-heritage-layout">
        <div>
          <div style={{ position: 'relative', width: '100%', height: '450px' }}>
            <Image 
              src="/images/crockery_dinner_set.png" 
              alt="Craftsmanship" 
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="heritage-img-element"
              style={{ objectFit: 'cover' }}
            />
          </div>
        </div>
        <div style={{ paddingRight: "2rem" }}>
          <p className="section-subtitle" style={{ textAlign: "left" }}>SINCE 1994</p>
          <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "2.8rem", color: "var(--dark)", marginBottom: "1.5rem" }}>
            The Art of Tablescaping
          </h2>
          <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem", lineHeight: "1.8" }}>
            At Orient Crockeries, we believe every meal is a celebration. Over the last three decades, we have partnered with India&apos;s leading five-star hotels and fine dining establishments, providing plates, cups, and bowls that blend performance with high design.
          </p>
          <p style={{ color: "var(--text-muted)", marginBottom: "2rem", lineHeight: "1.8" }}>
            Our select woodcraft collection is sourced from organic, sustainably harvested Acacia trees. Each board, mug, and casserole features natural grains and elegant finishes, bringing rustic luxury to your hospitality spreads.
          </p>
          <div className="heritage-stats-row">
            <div>
              <span style={{ fontFamily: "var(--font-serif)", fontSize: "2rem", color: "var(--primary)", fontWeight: "bold" }}>30+</span>
              <p style={{ fontSize: "0.8rem", fontWeight: "600", textTransform: "uppercase", letterSpacing: "1px" }}>Years Heritage</p>
            </div>
            <div>
              <span style={{ fontFamily: "var(--font-serif)", fontSize: "2rem", color: "var(--primary)", fontWeight: "bold" }}>1000+</span>
              <p style={{ fontSize: "0.8rem", fontWeight: "600", textTransform: "uppercase", letterSpacing: "1px" }}>Establishments Supplied</p>
            </div>
            <div>
              <span style={{ fontFamily: "var(--font-serif)", fontSize: "2rem", color: "var(--primary)", fontWeight: "bold" }}>100%</span>
              <p style={{ fontSize: "0.8rem", fontWeight: "600", textTransform: "uppercase", letterSpacing: "1px" }}>Food Safe Cert</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Showcase */}
      <section className="section">
        <div className="section-header">
          <p className="section-subtitle">Exquisite Highlights</p>
          <h2 className="section-title">Featured Pieces</h2>
        </div>
        <div className="product-grid">
          {featuredProducts.map((product) => {
            const inWish = isInWishlist(product.id);
            return (
              <div 
                key={product.id} 
                className="product-card" 
                onClick={() => router.push(`/product/${product.id}`)}
                style={{ cursor: "pointer" }}
              >
                <div className="product-img-wrapper">
                  {(product.stock <= 0 || product.stockStatus === 'Out of Stock') && <span className="product-badge out-stock">Out of Stock</span>}
                  {product.rating >= 4.9 && product.stock > 30 && product.stockStatus !== 'Out of Stock' && <span className="product-badge">Best Seller</span>}
                  <Image 
                    src={getValidImageUrl(product.image)} 
                    alt={product.name} 
                    fill 
                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                    className="product-image" 
                    style={getImageStyle(product, product.image, 'cover')}
                  />
                  <button 
                    className={`wishlist-btn ${inWish ? "active" : ""}`}
                    onClick={(e) => handleToggleWishlist(product, e)}
                    aria-label="Toggle Wishlist"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill={inWish ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                  </button>
                  <button 
                    className="share-btn"
                    onClick={(e) => handleShare(product, e)}
                    aria-label="Share Product"
                  >
                    <i className="fa-solid fa-share-nodes"></i>
                  </button>
                </div>
                <div className="product-info">
                  <span className="product-category">{product.category}</span>
                  <h3 className="product-title">{product.name}</h3>
                  {product.stockStatus !== 'Out of Stock' && product.stock > 0 && product.stock <= 3 && (
                    <div style={{ color: '#d32f2f', fontSize: '0.8rem', fontWeight: 'bold', marginTop: '4px', marginBottom: '8px' }}>
                      🔥 Only {product.stock} left
                    </div>
                  )}
                  <div className="product-price-row">
                    <div className="product-price" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      ₹{product.price.toFixed(2)}
                      {product.mrp && product.mrp > product.price && (
                        <>
                          <span style={{ fontSize: "0.85rem", color: "#94a3b8", textDecoration: "line-through", fontWeight: "500" }}>₹{product.mrp.toFixed(2)}</span>
                          <span style={{ backgroundColor: "#10b981", color: "#fff", padding: "2px 6px", borderRadius: "4px", fontSize: "0.7rem", fontWeight: "bold" }}>
                            {Math.round(((product.mrp - product.price) / product.mrp) * 100)}% OFF
                          </span>
                        </>
                      )}
                    </div>
                    <button 
                      className="product-action-btn"
                      onClick={(e) => handleAddToCart(product, e)}
                      disabled={product.stock <= 0 || product.stockStatus === 'Out of Stock'}
                    >
                      {(product.stock <= 0 || product.stockStatus === 'Out of Stock') ? "Unavailable" : "Add to Cart"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ textAlign: "center", marginTop: "3.5rem" }}>
          <Link href="/catalog" className="btn btn-outline" style={{ padding: "0.8rem 3rem" }}>
            View Full Catalog
          </Link>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="section section-alt" style={{ textAlign: "center" }}>
        <div className="section-header">
          <p className="section-subtitle">Patron Stories</p>
          <h2 className="section-title">The Choice of Connoisseurs</h2>
        </div>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <p style={{ fontFamily: "var(--font-serif)", fontSize: "1.6rem", fontStyle: "italic", color: "var(--dark)", marginBottom: "2rem" }}>
            &quot;We have partnered with Orient Crockeries for the dining service at our premium resort. Their bespoke bone china plates and organic wood platters have completely elevated our presentation. Exceptionally durable and beautifully crafted.&quot;
          </p>
          <span style={{ fontWeight: "600", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "2px", color: "var(--primary)" }}>
            &mdash; Executive Chef Rohit Sen, The Leela Regency
          </span>
        </div>
      </section>

      {/* Removed Specifications Modal */}
      {/* Floating Toast Notification */}
      <div className={`toast toast-success ${showToast ? "show" : ""}`}>
        <i className="fa-solid fa-circle-check" style={{ color: "var(--primary)", fontSize: "1.1rem" }}></i>
        <span>{toastMessage}</span>
      </div>
    </main>
  );
}
