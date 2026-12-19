"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, Share2, Star } from "lucide-react";

export default function ProductCard({
  product,
  imageUrl,
  isWishlisted,
  onAddToCart,
  onToggleWishlist,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const handleAddClick = (e) => {
    if (isOutOfStock) return;
    onAddToCart(product, e);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const salePrice = Number(product.price || 0);
  const mrp = Number(product.original_price || product.mrp || 0);
  const hasDiscount = mrp > salePrice && salePrice > 0;
  const discountPct = hasDiscount
    ? Math.round(((mrp - salePrice) / mrp) * 100)
    : 0;

  const stock = typeof product.stock === "number" ? product.stock : 10;
  const isOutOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock <= 3;

  // Single badge priority: Best Seller > New > Hot Deal
  let badgeText = null;
  if (product.is_best_seller || (product.rating && product.rating >= 4.8)) {
    badgeText = "Best Seller";
  } else if (product.is_new) {
    badgeText = "New";
  } else if (product.is_hot_deal) {
    badgeText = "Hot Deal";
  }

  return (
    <article
      className="product-card"
      style={{
        backgroundColor: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "12px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 2px 10px rgba(42, 31, 26, 0.05)",
      }}
    >
      {/* Square 1:1 Image Container */}
      <Link
        href={`/product/${product.id}`}
        style={{
          position: "relative",
          aspectRatio: "1 / 1",
          width: "100%",
          backgroundColor: "#F3EFEA",
          display: "block",
          overflow: "hidden",
        }}
      >
        {!imgFailed && imageUrl ? (
          <img
            src={imageUrl}
            alt={product.name || "Orient Crockeries product"}
            loading="lazy"
            onError={() => setImgFailed(true)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        ) : (
          <div
            aria-hidden="true"
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#EFE6D8",
              color: "#8E6425",
              fontFamily: "var(--font-serif)",
              fontSize: "2rem",
              fontWeight: 600,
            }}
          >
            O
          </div>
        )}

        {/* Top-Left Badge (Only One) */}
        {badgeText && (
          <span
            style={{
              position: "absolute",
              top: "10px",
              left: "10px",
              backgroundColor: badgeText === "Hot Deal" ? "var(--sale)" : "var(--primary)",
              color: "var(--bg)",
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              padding: "4px 10px",
              borderRadius: "999px",
              zIndex: 2,
            }}
          >
            {badgeText}
          </span>
        )}

        {/* Top-Right Wishlist 36px Circle */}
        {onToggleWishlist && (
          <button
            type="button"
            onClick={(e) => onToggleWishlist(product, e)}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              width: "36px",
              height: "36px",
              minWidth: "36px",
              minHeight: "36px",
              borderRadius: "50%",
              backgroundColor: "#FFFFFF",
              border: "1px solid var(--border)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              zIndex: 2,
              padding: 0,
            }}
          >
            <Heart
              size={16}
              strokeWidth={1.8}
              color={isWishlisted ? "#B5452E" : "#2A1F1A"}
              fill={isWishlisted ? "#B5452E" : "none"}
            />
          </button>
        )}

        {/* Bottom-Right Share 34px Circle */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const url = `${window.location.origin}/product/${product.id}`;
            if (navigator.share) {
              navigator.share({ title: product.name, url }).catch(() => { });
            } else {
              navigator.clipboard?.writeText(url);
            }
          }}
          aria-label="Share product"
          style={{
            position: "absolute",
            bottom: "10px",
            right: "10px",
            width: "34px",
            height: "34px",
            borderRadius: "50%",
            backgroundColor: "#FFFFFF",
            border: "1px solid var(--border)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            zIndex: 2,
            padding: 0,
            boxShadow: "0 2px 6px rgba(0,0,0,0.08)"
          }}
        >
          <Share2 size={15} strokeWidth={1.8} color="#2A1F1A" />
        </button>
      </Link>

      {/* Card Body */}
      <div
        style={{
          padding: "14px",
          display: "flex",
          flexDirection: "column",
          flex: 1,
          justifyContent: "space-between",
          gap: "8px",
        }}
      >
        <div>
          <div
            style={{
              fontSize: "12px",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "var(--brand-dark)",
              marginBottom: "4px",
            }}
          >
            {product.category || product.department || "Tableware"}
          </div>

          <Link href={`/product/${product.id}`}>
            <h3
              style={{
                fontFamily: "var(--font-playfair), 'Cormorant Garamond', Georgia, serif",
                fontSize: "15.5px",
                fontWeight: 700,
                color: "var(--text)",
                lineHeight: 1.32,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                minHeight: "2.64em",
                margin: 0,
              }}
            >
              {product.name}
            </h3>
          </Link>

          {product.rating > 0 && (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                fontSize: "12px",
                color: "var(--text-muted)",
                marginTop: "4px",
              }}
            >
              <Star size={12} fill="#B8863B" color="#B8863B" />
              <span>{Number(product.rating).toFixed(1)}</span>
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "auto" }}>
          {isLowStock && (
            <div style={{ fontSize: "11.5px", fontWeight: 700, color: "#c2410c" }}>
              Only {stock} left
            </div>
          )}

          {/* Price Row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                fontSize: "clamp(14px, 3.8vw, 17px)",
                fontWeight: 800,
                color: "var(--text)",
                whiteSpace: "nowrap",
              }}
            >
              ₹{salePrice.toLocaleString("en-IN")}
            </span>
            {hasDiscount && (
              <>
                <span
                  style={{
                    fontSize: "11.5px",
                    textDecoration: "line-through",
                    color: "var(--text-muted)",
                    whiteSpace: "nowrap",
                  }}
                >
                  ₹{mrp.toLocaleString("en-IN")}
                </span>
                <span
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 800,
                    color: "#ffffff",
                    background: "#b91c1c",
                    padding: "2px 7px",
                    borderRadius: "999px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {discountPct}% OFF
                </span>
              </>
            )}
          </div>

          {/* Full-Width Add to Cart Button */}
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddClick}
            className="add-to-cart-btn"
            style={{
              width: "100%",
              height: "44px",
              borderRadius: "10px",
              border: "none",
              background: isOutOfStock
                ? "#e2e8f0"
                : justAdded
                  ? "#15803d"
                  : "linear-gradient(135deg, #b45309 0%, #78350f 100%)",
              color: isOutOfStock ? "#64748b" : "#ffffff",
              fontSize: "13px",
              fontWeight: 700,
              letterSpacing: "0.5px",
              padding: "0 12px",
              whiteSpace: "nowrap",
              cursor: isOutOfStock ? "not-allowed" : "pointer",
              boxShadow: isOutOfStock ? "none" : "0 4px 12px rgba(120, 53, 15, 0.22)",
              transition: "transform 0.15s ease, box-shadow 0.15s ease, background 0.2s ease",
            }}
          >
            {isOutOfStock ? "Notify Me" : justAdded ? "Added ✓" : "Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}

