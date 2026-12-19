"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useApp } from "../../context/AppContext";
import { getImageStyle } from "../../utils/imageUtils";
import ProductImageZoomViewer from "../../components/ProductImageZoomViewer";
import ProductVideoEmbed from "../../components/ProductVideoEmbed";

const getValidImageUrl = (src) => {
  if (!src || typeof src !== 'string') return "/images/acacia_wood_casserole.png";
  const trimmed = src.trim();
  if (!trimmed) return "/images/acacia_wood_casserole.png";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("/")) {
    return trimmed;
  }
  return `/${trimmed}`;
};

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { products, addToCart, wishlist, toggleWishlist, isInWishlist } = useApp();
  
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeImage, setActiveImage] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (id && products && products.length > 0) {
      const pId = parseInt(id, 10) || id;
      const product = products.find(p => p.id === pId);
      if (product) {
        setSelectedProduct(product);
      } else {
        router.replace("/catalog"); // not found
      }
    }
  }, [id, products, router]);

  const relatedProducts = useMemo(() => {
    if (!selectedProduct || !products.length) return [];
    
    // First, find exact variants of the same product
    const getBaseName = (name) => {
      const match = name.match(/^(.*?)\s+\d+(\.\d+)?\s*(cm|L|ml|inch)\b/i);
      return match ? match[1].trim() : name;
    };
    const currentBaseName = getBaseName(selectedProduct.name);
    
    let related = products.filter(p => p.id !== selectedProduct.id && getBaseName(p.name) === currentBaseName);
    
    // If less than 5, backfill with same category
    if (related.length < 5) {
      const sameCat = products.filter(p => p.category === selectedProduct.category && p.id !== selectedProduct.id && getBaseName(p.name) !== currentBaseName);
      related = [...related, ...sameCat];
    }
    
    // If still less than 5, backfill with same department
    if (related.length < 5) {
      const more = products.filter(p => p.department === selectedProduct.department && p.category !== selectedProduct.category && p.id !== selectedProduct.id);
      related = [...related, ...more];
    }
    
    // Final backfill
    if (related.length < 5) {
      const others = products.filter(p => p.department !== selectedProduct.department && p.id !== selectedProduct.id && (p.rating >= 4.5 || p.id % 2 === 0));
      related = [...related, ...others];
    }
    
    return related.slice(0, 5);
  }, [selectedProduct, products]);

  const variations = useMemo(() => {
    if (!selectedProduct || !products.length) return [];
    
    const getBaseName = (name) => {
      // Extract the common base name by matching everything before the size (e.g. 20cm, 2L)
      const match = name.match(/^(.*?)\s+\d+(\.\d+)?\s*(cm|L|ml|inch)\b/i);
      return match ? match[1].trim() : name;
    };

    const currentBaseName = getBaseName(selectedProduct.name);
    if (currentBaseName === selectedProduct.name) return []; // No size pattern found

    const variants = products.filter(p => {
      if (p.id === selectedProduct.id) return false;
      return p.category === selectedProduct.category && getBaseName(p.name) === currentBaseName;
    });

    if (variants.length === 0) return [];
    return [selectedProduct, ...variants].sort((a, b) => a.price - b.price);
  }, [selectedProduct, products]);

  const getSizeLabel = (name) => {
    const match = name.match(/\b\d+(\.\d+)?\s*(cm|L|ml|inch)\b/i);
    return match ? match[0].toUpperCase() : "1 UNIT";
  };

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleAddToCart = (product, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (addToCart(product, quantity)) {
      triggerToast(`Added ${quantity} ${product.name} to Cart`);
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

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.handleProductShare = handleShare;
    }
  }, []);

  if (!selectedProduct) {
    return (
      <div className="container" style={{ marginTop: "100px", minHeight: "50vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p>Loading Product...</p>
      </div>
    );
  }

  return (
    <main style={{ marginTop: 0, paddingBottom: "90px" }}>
      <div className="container product-detail-page" style={{ paddingTop: "12px" }}>
        
        {/* Clean Top Back Bar */}
        <div style={{ marginBottom: "12px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
          <button 
            type="button" 
            onClick={() => {
              if (typeof window !== 'undefined' && window.history.length > 1) {
                router.back();
              } else {
                router.push('/catalog');
              }
            }}
            style={{ 
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              padding: '7px 14px',
              cursor: 'pointer', 
              color: '#0f172a',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              borderRadius: '999px',
              fontSize: '0.84rem',
              fontWeight: '600',
              boxShadow: '0 1px 4px rgba(15,23,42,0.06)'
            }}
          >
            <i className="fa-solid fa-arrow-left" style={{ fontSize: '0.85rem' }}></i>
            <span>Back</span>
          </button>
          <span style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: '500', letterSpacing: '0.3px' }}>
            <Link href="/catalog" style={{ color: "#64748b", textDecoration: 'none' }}>Catalog</Link> 
            <span style={{ margin: '0 6px', color: '#cbd5e1' }}>/</span> 
            {selectedProduct.department}
            <span style={{ margin: '0 6px', color: '#cbd5e1' }}>/</span> 
            <span style={{ color: '#0f172a', fontWeight: '600' }}>{selectedProduct.category}</span>
          </span>
        </div>

        <div className="product-detail-layout" style={{ display: "flex", flexWrap: "wrap", gap: "10px", background: "var(--bg-surface)", padding: "12px", borderRadius: "14px", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
          
          <div className="modal-img-side" style={{ flex: "1 1 300px", minWidth: 0, maxWidth: "100%" }}>
            <ProductImageZoomViewer 
              product={selectedProduct} 
              activeImage={activeImage} 
              getValidImageUrl={getValidImageUrl} 
            />
            {selectedProduct.images && Array.isArray(selectedProduct.images) && selectedProduct.images.length > 1 && (
              <div className="thumbnail-gallery" style={{ display: 'flex', gap: '8px', padding: '8px 2px 2px', overflowX: 'auto', width: '100%', justifyContent: 'center', alignItems: 'center' }}>
                {selectedProduct.images.map((img, idx) => (
                  <Image 
                    key={idx} 
                    src={getValidImageUrl(img)} 
                    alt={`${selectedProduct.name} - view ${idx + 1}`} 
                    width={56}
                    height={56}
                    className={`thumbnail ${(activeImage === img || (!activeImage && selectedProduct.image === img)) ? 'active' : ''}`}
                    onClick={() => setActiveImage(img)}
                    style={{
                      ...getImageStyle(selectedProduct, img, 'cover'),
                      cursor: 'pointer',
                      borderRadius: '8px',
                      width: '56px',
                      height: '56px',
                      flexShrink: 0,
                      transition: 'transform 0.15s ease, border-color 0.15s ease'
                    }}
                  />
                ))}
              </div>
            )}
          </div>
          
          <div className="modal-content-side" style={{ flex: "1 1 300px", minWidth: 0, maxWidth: "100%", display: "flex", flexDirection: "column", gap: "10px" }}>
            {/* Card A: Product Info Card */}
            <div style={{
              background: "linear-gradient(180deg, #fdfaf5 0%, #f9f3e8 100%)",
              border: "1px solid #e7d7be",
              borderRadius: "14px",
              padding: "14px 16px",
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "6px",
              boxShadow: "0 2px 10px rgba(92, 64, 51, 0.05)"
            }}>
              <span className="modal-meta-label category-pill" style={{ fontSize: "0.68rem", padding: "3px 10px", margin: 0 }}>
                <i className="fa-solid fa-gem" style={{ fontSize: "0.62rem", marginRight: "4px" }}></i>
                {selectedProduct.department}
              </span>
              <h1 className="modal-title" style={{ fontSize: "clamp(17px, 2.8vw, 24px)", lineHeight: 1.25, margin: 0, overflowWrap: "anywhere", textAlign: "center", color: "#2c1d12" }}>{selectedProduct.name}</h1>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "center", gap: "8px", marginTop: "2px" }}>
                <span className="product-price" style={{ fontSize: "1.4rem", fontWeight: 800, color: "#3d2616" }}>₹{selectedProduct.price.toFixed(2)}</span>
                {selectedProduct.mrp && selectedProduct.mrp > selectedProduct.price && (
                  <>
                    <span style={{ fontSize: "0.95rem", color: "#94a3b8", textDecoration: "line-through", fontWeight: "500" }}>
                      ₹{selectedProduct.mrp.toFixed(2)}
                    </span>
                    <span style={{ backgroundColor: "var(--sale)", color: "#fff", padding: "2px 8px", borderRadius: "999px", fontSize: "0.72rem", fontWeight: "700", whiteSpace: "nowrap" }}>
                      {Math.round(((selectedProduct.mrp - selectedProduct.price) / selectedProduct.mrp) * 100)}% OFF
                    </span>
                  </>
                )}
                {selectedProduct.is_hot_deal && (
                  <span style={{ backgroundColor: "var(--sale)", color: "#fff", padding: "2px 8px", borderRadius: "999px", fontSize: "0.72rem", fontWeight: "700", whiteSpace: "nowrap" }}>
                    Hot Deal
                  </span>
                )}
              </div>
              {selectedProduct.stockStatus !== 'Out of Stock' && selectedProduct.stock > 0 && selectedProduct.stock <= 3 && (
                <div style={{ color: 'var(--sale)', fontSize: '0.8rem', fontWeight: '700' }}>
                  Only {selectedProduct.stock} left
                </div>
              )}
            </div>

            {/* Card B: Pack Size / Option Card */}
            <div style={{
              background: "#ffffff",
              border: "1px solid #e7dfd5",
              borderRadius: "14px",
              padding: "12px 14px",
              textAlign: "center",
              boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)"
            }}>
              {variations.length > 0 ? (
                <div>
                  <span style={{ fontSize: "0.7rem", fontWeight: "700", color: "#78716c", textTransform: "uppercase", letterSpacing: "0.9px" }}>Available Sizes</span>
                  <div style={{ marginTop: "8px", display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "center" }}>
                    {variations.map((v) => {
                      const isSelected = v.id === selectedProduct.id;
                      return (
                        <button 
                          key={v.id}
                          onClick={() => !isSelected && router.push(`/product/${v.id}`)}
                          style={{
                            padding: "6px 14px",
                            borderRadius: "8px",
                            border: isSelected ? "1.5px solid #6b4423" : "1px solid #d6d3d1",
                            backgroundColor: isSelected ? "#f5ebd9" : "#fff",
                            color: isSelected ? "#4a2e16" : "#57534e",
                            fontWeight: isSelected ? "700" : "500",
                            fontSize: "0.8rem",
                            cursor: isSelected ? "default" : "pointer",
                            transition: "all 0.2s"
                          }}
                        >
                          {getSizeLabel(v.name)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  <span style={{ fontSize: "0.7rem", fontWeight: "700", color: "#78716c", textTransform: "uppercase", letterSpacing: "0.9px" }}>Pack Size / Option</span>
                  <div style={{ marginTop: "8px", display: "flex", gap: "8px", justifyContent: "center" }}>
                    <button style={{
                      padding: "6px 16px",
                      borderRadius: "8px",
                      border: "1.5px solid #6b4423",
                      backgroundColor: "#f5ebd9",
                      color: "#4a2e16",
                      fontWeight: "700",
                      fontSize: "0.8rem",
                      cursor: "default"
                    }}>1 UNIT</button>
                  </div>
                </div>
              )}
            </div>

            {/* Card C: Purchase & Actions Card */}
            <div style={{
              background: "#fdfaf5",
              border: "1px solid #e7d7be",
              borderRadius: "14px",
              padding: "12px 14px",
              boxShadow: "0 2px 10px rgba(92, 64, 51, 0.05)",
              display: "flex",
              flexDirection: "column",
              gap: "10px"
            }}>
              {/* Cart Actions - Qty + Add to Cart side by side */}
              <div className="purchase-actions-row" style={{ display: "flex", flexDirection: "row", flexWrap: "nowrap", alignItems: "center", gap: "10px", margin: 0, width: "100%" }}>
                <div style={{ display: "flex", alignItems: "center", border: "1px solid #d6c4ad", borderRadius: "10px", overflow: "hidden", height: "42px", background: "#ffffff", flexShrink: 0 }}>
                  <button 
                    style={{ width: "34px", height: "100%", background: "#fff", border: "none", cursor: "pointer", fontSize: "1.05rem", color: "#5c4033" }}
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >-</button>
                  <span style={{ width: "30px", textAlign: "center", fontWeight: "700", fontSize: "0.9rem", color: "#2c1d12" }}>{quantity}</span>
                  <button 
                    style={{ width: "34px", height: "100%", background: "#fff", border: "none", cursor: "pointer", fontSize: "1.05rem", color: "#5c4033" }}
                    onClick={() => setQuantity(quantity + 1)}
                  >+</button>
                </div>
                <button 
                  style={{
                    flex: 1,
                    minWidth: 0,
                    height: "42px",
                    background: "linear-gradient(135deg, #5c3a21 0%, #3d2616 100%)",
                    color: "#fdfaf5",
                    border: "none",
                    borderRadius: "999px",
                    fontWeight: "600",
                    fontSize: "0.9rem",
                    cursor: selectedProduct.stock <= 0 || selectedProduct.stockStatus === 'Out of Stock' ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    boxShadow: "0 4px 12px rgba(61, 38, 22, 0.2)",
                    opacity: selectedProduct.stock <= 0 || selectedProduct.stockStatus === 'Out of Stock' ? 0.6 : 1
                  }}
                  onClick={(e) => handleAddToCart(selectedProduct, e)}
                  disabled={selectedProduct.stock <= 0 || selectedProduct.stockStatus === 'Out of Stock'}
                >
                  <i className="fa-solid fa-cart-shopping"></i>
                  <span>{(selectedProduct.stock <= 0 || selectedProduct.stockStatus === 'Out of Stock') ? "Out of Stock" : "Add to cart"}</span>
                </button>
              </div>

              {/* Wishlist & Share Action Row inside Product Page */}
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", margin: 0 }}>
                <button
                  type="button"
                  onClick={(e) => handleToggleWishlist(selectedProduct, e)}
                  style={{
                    flex: 1,
                    height: "38px",
                    padding: "0 14px",
                    borderRadius: "999px",
                    border: isInWishlist(selectedProduct.id) ? "1.5px solid #e11d48" : "1.5px solid #fda4af",
                    backgroundColor: isInWishlist(selectedProduct.id) ? "#e11d48" : "#fff1f2",
                    color: isInWishlist(selectedProduct.id) ? "#ffffff" : "#be123c",
                    fontWeight: "600",
                    fontSize: "0.82rem",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    whiteSpace: "nowrap"
                  }}
                >
                  <i className={isInWishlist(selectedProduct.id) ? "fa-solid fa-heart" : "fa-regular fa-heart"}></i>
                  <span>{isInWishlist(selectedProduct.id) ? "Saved" : "Wishlist"}</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => handleShare(selectedProduct, e)}
                  style={{
                    flex: 1,
                    height: "38px",
                    padding: "0 14px",
                    borderRadius: "999px",
                    border: "1.5px solid #fcd34d",
                    backgroundColor: "#fffbeb",
                    color: "#92400e",
                    fontWeight: "600",
                    fontSize: "0.82rem",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    whiteSpace: "nowrap"
                  }}
                >
                  <i className="fa-solid fa-share-nodes"></i>
                  <span>Share</span>
                </button>
              </div>

            {/* Trust Badges */}
              <div className="trust-cards-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px", marginBottom: "12px" }}>
                <div style={{ border: "1px solid #e2e8f0", borderRadius: "10px", padding: "10px 6px", textAlign: "center", backgroundColor: "#fff", boxShadow: "0 2px 4px rgba(0,0,0,0.02)" }}>
                  <i className="fa-solid fa-truck-fast" style={{ fontSize: "1rem", color: "#0f172a", marginBottom: "5px" }}></i>
                  <div style={{ fontSize: "0.72rem", fontWeight: "700", color: "#0f172a", lineHeight: "1.2" }}>Fast delivery</div>
                  <div style={{ fontSize: "0.62rem", color: "#64748b", marginTop: "2px" }}>Local hyper-fast</div>
                </div>
                <div style={{ border: "1px solid #e2e8f0", borderRadius: "10px", padding: "10px 6px", textAlign: "center", backgroundColor: "#fff", boxShadow: "0 2px 4px rgba(0,0,0,0.02)" }}>
                  <i className="fa-solid fa-shield-halved" style={{ fontSize: "1rem", color: "#0f172a", marginBottom: "5px" }}></i>
                  <div style={{ fontSize: "0.72rem", fontWeight: "700", color: "#0f172a", lineHeight: "1.2" }}>Orient Crockery</div>
                  <div style={{ fontSize: "0.62rem", color: "#64748b", marginTop: "2px" }}>Trusted product</div>
                </div>
                <div style={{ border: "1px solid #e2e8f0", borderRadius: "10px", padding: "10px 6px", textAlign: "center", backgroundColor: "#fff", boxShadow: "0 2px 4px rgba(0,0,0,0.02)" }}>
                  <i className="fa-solid fa-location-dot" style={{ fontSize: "1rem", color: "#0f172a", marginBottom: "5px" }}></i>
                  <div style={{ fontSize: "0.72rem", fontWeight: "700", color: "#0f172a", lineHeight: "1.2" }}>Near you</div>
                  <div style={{ fontSize: "0.62rem", color: "#64748b", marginTop: "2px" }}>Local dispatch</div>
                </div>
              </div>

              {/* Warranty Badge */}
              {selectedProduct.warranty && selectedProduct.warranty !== "No Warranty" && (
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "10px 14px",
                  backgroundColor: "#f0fdf4",
                  border: "1px solid #bbf7d0",
                  borderRadius: "10px",
                  marginBottom: "1.5rem"
                }}>
                  <i className="fa-solid fa-shield-halved" style={{ color: "#16a34a", fontSize: "1.1rem", flexShrink: 0 }}></i>
                  <div>
                    <div style={{ fontSize: "0.72rem", fontWeight: "700", color: "#15803d", textTransform: "uppercase", letterSpacing: "0.5px" }}>Warranty</div>
                    <div style={{ fontSize: "0.88rem", fontWeight: "600", color: "#14532d" }}>{selectedProduct.warranty}</div>
                  </div>
                </div>
              )}

              {/* About this product */}
              <div style={{ border: "1px solid #e2e8f0", borderRadius: "12px", backgroundColor: "#fff", overflow: "hidden", marginBottom: "2rem", boxShadow: "0 2px 8px rgba(0,0,0,0.03)" }}>
                <div style={{ padding: "12px 16px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid #e2e8f0", backgroundColor: "#f8fafc" }}>
                  <i className="fa-solid fa-circle-info" style={{ color: "#0f172a" }}></i>
                  <span style={{ fontWeight: "700", fontSize: "0.9rem", color: "#0f172a" }}>About this product</span>
                </div>
                <div style={{ padding: "16px", fontSize: "0.9rem", color: "#475569", lineHeight: "1.6" }}>
                  {selectedProduct.description || "Indulging design and elite utility from Orient Crockeries, crafted to perfection."}
                </div>
              </div>
            </div>

            <ProductVideoEmbed product={selectedProduct} />

            {selectedProduct.reviews && selectedProduct.reviews.length > 0 && (
              <div style={{ marginTop: "1.5rem", borderTop: "1px solid #e2e8f0", paddingTop: "1.2rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "1rem" }}>
                  <h3 style={{ fontSize: "1rem", fontWeight: "700", color: "#1e293b", margin: 0 }}>Customer Reviews</h3>
                  <span style={{ backgroundColor: "#f1f5f9", color: "#475569", padding: "2px 8px", borderRadius: "12px", fontSize: "0.8rem", fontWeight: "600" }}>
                    {selectedProduct.reviews.length} {selectedProduct.reviews.length === 1 ? 'Review' : 'Reviews'}
                  </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {selectedProduct.reviews.map((review, idx) => {
                    const initial = review.reviewerName ? review.reviewerName.charAt(0).toUpperCase() : "U";
                    const dateObj = review.timestamp ? new Date(review.timestamp) : new Date();
                    const dateStr = dateObj.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
                    return (
                      <div key={idx} style={{ paddingBottom: "12px", borderBottom: idx !== selectedProduct.reviews.length - 1 ? "1px solid #f1f5f9" : "none" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "6px" }}>
                          <div style={{ width: "32px", height: "32px", borderRadius: "50%", backgroundColor: "#e0e7ff", color: "#4338ca", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "0.85rem", flexShrink: 0 }}>
                            {initial}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: "600", fontSize: "0.88rem", color: "#334155" }}>{review.reviewerName}</div>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "2px" }}>
                              <div style={{ fontSize: "0.8rem", display: "flex", letterSpacing: "1px" }}>
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <span key={i} style={{ color: i < review.rating ? "#f59e0b" : "#e2e8f0" }}>★</span>
                                ))}
                              </div>
                              <span style={{ color: "#94a3b8", fontSize: "0.75rem", fontWeight: "500" }}>{dateStr}</span>
                            </div>
                          </div>
                        </div>
                        <p style={{ fontSize: "0.85rem", color: "#475569", margin: "4px 0 0 0", lineHeight: "1.4", paddingLeft: "44px" }}>
                          {review.comment}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* You May Also Like Section */}
        {relatedProducts.length > 0 && (
          <div className="related-products-section" style={{ marginTop: "2rem" }}>
            <h3 className="related-products-title" style={{ fontSize: "1.35rem", marginBottom: "1rem" }}>You May Also Like</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(155px, 1fr))", gap: "12px" }}>
              {relatedProducts.map(rp => {
                return (
                  <div 
                    key={rp.id} 
                    className="product-card" 
                    onClick={() => router.push(`/product/${rp.id}`)}
                    style={{ cursor: "pointer", display: "flex", flexDirection: "column", height: "100%" }}
                  >
                    <div className="product-img-wrapper" style={{ aspectRatio: "1 / 1", position: "relative" }}>
                      {(rp.stock <= 0 || rp.stockStatus === 'Out of Stock') && <span className="product-badge out-stock">Out of Stock</span>}
                      {rp.rating >= 4.9 && rp.stock > 30 && rp.stockStatus !== 'Out of Stock' && <span className="product-badge">Best Seller</span>}
                      <Image 
                        src={getValidImageUrl(rp.image)} 
                        alt={rp.name} 
                        fill 
                        sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                        className="product-image" 
                        style={getImageStyle(rp, rp.image, 'cover')}
                      />
                    </div>
                    <div className="product-info" style={{ padding: "10px", display: "flex", flexDirection: "column", flex: 1, textAlign: "center", alignItems: "center" }}>
                      <span className="product-category" style={{ fontSize: "0.68rem", color: "#0ea5e9", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.4px", marginBottom: "4px" }}>{rp.department || rp.category}</span>
                      <h3 className="product-title" style={{ fontSize: "0.84rem", fontWeight: "600", color: "#1e293b", margin: "0 0 8px 0", lineHeight: "1.3", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", minHeight: "2.6em" }}>{rp.name}</h3>
                      <div style={{ marginTop: "auto", width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                        <div className="product-price" style={{ fontSize: "0.95rem", fontWeight: "700", color: "#0f172a", display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap", gap: "4px 6px" }}>
                          <span style={{ whiteSpace: "nowrap" }}>₹{rp.price.toFixed(2)}</span>
                          {rp.mrp && rp.mrp !== rp.price && (
                            <span style={{ fontSize: "0.75rem", color: "#94a3b8", textDecoration: "line-through", fontWeight: "500", whiteSpace: "nowrap" }}>₹{rp.mrp.toFixed(2)}</span>
                          )}
                        </div>
                        <button 
                          className="btn-add-to-cart"
                          style={{ width: "100%", borderRadius: "8px", padding: "7px 10px", fontSize: "0.78rem" }}
                          onClick={(e) => handleAddToCart(rp, e)}
                          disabled={rp.stock <= 0 || rp.stockStatus === 'Out of Stock'}
                          aria-label={`Add ${rp.name} to cart`}
                        >
                          <i className="fa-solid fa-cart-shopping"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>

      <div className={`toast toast-success ${showToast ? "show" : ""}`}>
        <i className="fa-solid fa-circle-check" style={{ color: "var(--primary)", fontSize: "1.1rem" }}></i>
        <span>{toastMessage}</span>
      </div>
    </main>
  );
}
