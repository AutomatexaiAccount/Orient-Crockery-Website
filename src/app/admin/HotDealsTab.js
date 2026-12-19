"use client";
import React, { useState, useMemo } from "react";

export default function HotDealsTab({ products = [], setProducts, loadDbData, triggerToast, supabase }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [selectedToAdd, setSelectedToAdd] = useState([]);
  const [selectedToRemove, setSelectedToRemove] = useState([]);
  const [isUpdating, setIsUpdating] = useState(false);

  // Active Hot Deal products
  const activeHotDeals = useMemo(() => {
    return products.filter((p) => Boolean(p.is_hot_deal));
  }, [products]);

  // Unique categories for filter dropdown
  const categories = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set).sort();
  }, [products]);

  // Filtered products for selection (non-hot-deals or all)
  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = categoryFilter === "ALL" || p.category === categoryFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      const nameMatch = (p.name || "").toLowerCase().includes(q);
      const catMatch = (p.category || "").toLowerCase().includes(q);
      const idMatch = String(p.id || "").toLowerCase().includes(q);
      return nameMatch || catMatch || idMatch;
    });
  }, [products, searchQuery, categoryFilter]);

  const nonHotDealVisible = useMemo(() => {
    return filteredCatalog.filter((p) => !p.is_hot_deal);
  }, [filteredCatalog]);

  const updateHotDealStatus = async (targetIds, isHotDeal) => {
    if (!targetIds || targetIds.length === 0) return;
    setIsUpdating(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      let successCount = 0;
      const failedNames = [];

      for (const id of targetIds) {
        const prod = products.find((p) => p.id === id);
        if (!prod) continue;

        const payload = {
          ...prod,
          is_hot_deal: Boolean(isHotDeal)
        };

        try {
          const apiRes = await fetch("/api/admin/products/save", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {})
            },
            body: JSON.stringify(payload)
          });
          const apiData = await apiRes.json();
          if (!apiData.success) {
            const { error } = await supabase
              .from("products")
              .update({ is_hot_deal: Boolean(isHotDeal) })
              .eq("id", id);
            if (error) throw new Error(apiData.message || error.message);
          }
          successCount++;
        } catch (err) {
          console.error(`Failed to update hot deal for ${prod.name}:`, err);
          failedNames.push(prod.name);
        }
      }

      // Optimistically sync local products state
      if (setProducts) {
        setProducts((prev) =>
          prev.map((p) =>
            targetIds.includes(p.id) && !failedNames.includes(p.name)
              ? { ...p, is_hot_deal: Boolean(isHotDeal) }
              : p
          )
        );
      }

      if (loadDbData) {
        await loadDbData();
      }

      if (isHotDeal) {
        setSelectedToAdd([]);
        if (successCount > 0) {
          triggerToast(`Added ${successCount} product${successCount > 1 ? "s" : ""} to Hot Deals!`, "success");
        }
      } else {
        setSelectedToRemove([]);
        if (successCount > 0) {
          triggerToast(`Removed ${successCount} product${successCount > 1 ? "s" : ""} from Hot Deals.`, "success");
        }
      }

      if (failedNames.length > 0) {
        triggerToast(`Failed to update: ${failedNames.slice(0, 2).join(", ")}${failedNames.length > 2 ? "..." : ""}`, "error");
      }
    } catch (error) {
      console.error("Hot Deals update error:", error);
      triggerToast("Failed to update Hot Deals: " + (error.message || "Unknown error"), "error");
    } finally {
      setIsUpdating(false);
    }
  };

  const toggleSelectToAdd = (id) => {
    setSelectedToAdd((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectToRemove = (id) => {
    setSelectedToRemove((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAllVisible = () => {
    const visibleIds = nonHotDealVisible.map((p) => p.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedToAdd.includes(id));
    if (allSelected) {
      setSelectedToAdd((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedToAdd((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const getProductImage = (p) => {
    if (Array.isArray(p.images) && p.images.length > 0) return p.images[0];
    if (typeof p.image === "string" && p.image.trim()) return p.image;
    return "/images/logo.jpg";
  };

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    padding: "20px 24px",
    boxShadow: "0 1px 3px rgba(15, 23, 42, 0.04)"
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px", paddingTop: "4px", paddingBottom: "28px" }}>
      {/* Header Card */}
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span style={{
              width: "42px",
              height: "42px",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #fff1f2 0%, #fee2e2 100%)",
              color: "#dc2626",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.1rem",
              border: "1px solid #fecaca",
              boxShadow: "0 2px 6px rgba(220, 38, 38, 0.1)"
            }}>
              <i className="fa-solid fa-fire"></i>
            </span>
            <div>
              <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: "800", color: "#0f172a", letterSpacing: "-0.01em" }}>
                Hot Deals Manager
              </h2>
              <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#64748b" }}>
                Manage which products appear in <strong>Today&apos;s Hot Deals</strong> on the homepage — no need to edit products one by one.
              </p>
            </div>
          </div>
          <span style={{
            background: "#fef2f2",
            color: "#b91c1c",
            border: "1px solid #fecaca",
            borderRadius: "999px",
            padding: "6px 14px",
            fontSize: "0.78rem",
            fontWeight: "700",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px"
          }}>
            <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#ef4444", display: "inline-block" }}></span>
            {activeHotDeals.length} Live on Homepage
          </span>
        </div>

        {/* Mini KPI Strip */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: "12px",
          marginTop: "16px",
          paddingTop: "16px",
          borderTop: "1px solid #f1f5f9"
        }}>
          <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "10px", padding: "10px 14px" }}>
            <div style={{ fontSize: "0.7rem", fontWeight: "700", color: "#b91c1c", textTransform: "uppercase", letterSpacing: "0.04em" }}>Active Hot Deals</div>
            <div style={{ fontSize: "1.35rem", fontWeight: "800", color: "#991b1b", marginTop: "2px" }}>{activeHotDeals.length}</div>
          </div>
          <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "10px 14px" }}>
            <div style={{ fontSize: "0.7rem", fontWeight: "700", color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em" }}>Total Catalog</div>
            <div style={{ fontSize: "1.35rem", fontWeight: "800", color: "#0f172a", marginTop: "2px" }}>{products.length}</div>
          </div>
          <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "10px", padding: "10px 14px" }}>
            <div style={{ fontSize: "0.7rem", fontWeight: "700", color: "#15803d", textTransform: "uppercase", letterSpacing: "0.04em" }}>Available to Add</div>
            <div style={{ fontSize: "1.35rem", fontWeight: "800", color: "#166534", marginTop: "2px" }}>{Math.max(0, products.length - activeHotDeals.length)}</div>
          </div>
          <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: "10px", padding: "10px 14px" }}>
            <div style={{ fontSize: "0.7rem", fontWeight: "700", color: "#1d4ed8", textTransform: "uppercase", letterSpacing: "0.04em" }}>Selected Now</div>
            <div style={{ fontSize: "1.35rem", fontWeight: "800", color: "#1e40af", marginTop: "2px" }}>{selectedToAdd.length}</div>
          </div>
        </div>

        {activeHotDeals.length > 8 && (
          <div style={{
            marginTop: "12px",
            padding: "8px 12px",
            background: "#fffbeb",
            border: "1px solid #fde68a",
            borderRadius: "8px",
            fontSize: "0.78rem",
            color: "#92400e",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}>
            <i className="fa-solid fa-circle-info"></i>
            <span>The homepage Hot Deals section currently displays up to the first 8 active Hot Deal products.</span>
          </div>
        )}
      </div>

      {/* Currently Active Hot Deals */}
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px" }}>
          <h3 style={{ margin: 0, fontSize: "0.98rem", fontWeight: "700", color: "#0f172a" }}>
            Currently Featured in Hot Deals ({activeHotDeals.length})
          </h3>
          {selectedToRemove.length > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => setSelectedToRemove([])}
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  background: "#ffffff",
                  color: "#475569",
                  fontSize: "0.78rem",
                  fontWeight: "600",
                  cursor: "pointer"
                }}
              >
                Clear ({selectedToRemove.length})
              </button>
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => updateHotDealStatus(selectedToRemove, false)}
                style={{
                  padding: "6px 14px",
                  borderRadius: "8px",
                  border: "none",
                  background: "#ef4444",
                  color: "#ffffff",
                  fontSize: "0.78rem",
                  fontWeight: "700",
                  cursor: isUpdating ? "not-allowed" : "pointer",
                  opacity: isUpdating ? 0.65 : 1,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px"
                }}
              >
                <i className="fa-solid fa-trash-can"></i>
                Remove Selected ({selectedToRemove.length})
              </button>
            </div>
          )}
        </div>

        {activeHotDeals.length === 0 ? (
          <div style={{
            padding: "28px 16px",
            textAlign: "center",
            background: "#f8fafc",
            borderRadius: "10px",
            border: "1px dashed #cbd5e1",
            color: "#64748b",
            fontSize: "0.86rem"
          }}>
            <i className="fa-solid fa-fire-extinguisher" style={{ fontSize: "1.4rem", marginBottom: "8px", display: "block", color: "#94a3b8" }}></i>
            No products are currently selected for Hot Deals. Use the product selector below to add products.
          </div>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: "12px"
          }}>
            {activeHotDeals.map((p) => {
              const isSelected = selectedToRemove.includes(p.id);
              return (
                <div
                  key={p.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "10px",
                    borderRadius: "10px",
                    border: isSelected ? "1.5px solid #ef4444" : "1px solid #e2e8f0",
                    background: isSelected ? "#fef2f2" : "#ffffff",
                    transition: "all 0.15s ease"
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelectToRemove(p.id)}
                    style={{ width: "16px", height: "16px", cursor: "pointer", flexShrink: 0 }}
                    title="Select for bulk removal"
                  />
                  <img
                    src={getProductImage(p)}
                    alt={p.name}
                    style={{
                      width: "46px",
                      height: "46px",
                      objectFit: "cover",
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                      flexShrink: 0
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: "0.82rem",
                      fontWeight: "600",
                      color: "#0f172a",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis"
                    }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: "0.74rem", color: "#64748b", marginTop: "2px" }}>
                      ₹{Number(p.price || 0).toLocaleString("en-IN")} • Stock: {p.stock ?? 0}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isUpdating}
                    onClick={() => updateHotDealStatus([p.id], false)}
                    title="Remove from Hot Deals"
                    style={{
                      background: "#fef2f2",
                      color: "#dc2626",
                      border: "1px solid #fecaca",
                      borderRadius: "6px",
                      padding: "5px 8px",
                      fontSize: "0.72rem",
                      fontWeight: "700",
                      cursor: isUpdating ? "not-allowed" : "pointer",
                      flexShrink: 0
                    }}
                  >
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Products Selector */}
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "14px" }}>
          <h3 style={{ margin: 0, fontSize: "0.98rem", fontWeight: "700", color: "#0f172a" }}>
            Select Products for Hot Deals ({filteredCatalog.length} shown)
          </h3>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            {selectedToAdd.length > 0 && (
              <>
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() => setSelectedToAdd([])}
                  style={{
                    padding: "7px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    background: "#ffffff",
                    color: "#475569",
                    fontSize: "0.78rem",
                    fontWeight: "600",
                    cursor: "pointer"
                  }}
                >
                  Clear Selection
                </button>
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() => updateHotDealStatus(selectedToAdd, true)}
                  style={{
                    padding: "7px 16px",
                    borderRadius: "8px",
                    border: "none",
                    background: "#0f172a",
                    color: "#ffffff",
                    fontSize: "0.78rem",
                    fontWeight: "700",
                    cursor: isUpdating ? "not-allowed" : "pointer",
                    opacity: isUpdating ? 0.65 : 1,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px"
                  }}
                >
                  <i className={`fa-solid ${isUpdating ? "fa-spinner fa-spin" : "fa-fire"}`}></i>
                  Add Selected to Hot Deals ({selectedToAdd.length})
                </button>
              </>
            )}
          </div>
        </div>

        {/* Search & Filter Row */}
        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap", marginBottom: "14px" }}>
          <div style={{ position: "relative", flex: "1 1 260px", minWidth: "220px" }}>
            <i className="fa-solid fa-magnifying-glass" style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8", fontSize: "0.85rem" }}></i>
            <input
              type="text"
              placeholder="Search products by name, category, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: "100%",
                height: "38px",
                paddingLeft: "36px",
                paddingRight: searchQuery ? "32px" : "12px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                fontSize: "0.84rem",
                outline: "none",
                background: "#ffffff"
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                style={{
                  position: "absolute",
                  right: "8px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  color: "#94a3b8",
                  cursor: "pointer",
                  padding: "4px"
                }}
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            )}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="oc-filter-select"
            style={{
              height: "38px",
              padding: "0 12px",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              fontSize: "0.84rem",
              background: "#ffffff",
              minWidth: "160px"
            }}
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <button
            type="button"
            disabled={nonHotDealVisible.length === 0 || isUpdating}
            onClick={toggleSelectAllVisible}
            style={{
              height: "38px",
              padding: "0 14px",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              background: "#f8fafc",
              color: "#334155",
              fontSize: "0.78rem",
              fontWeight: "600",
              cursor: nonHotDealVisible.length === 0 ? "not-allowed" : "pointer",
              whiteSpace: "nowrap"
            }}
          >
            {nonHotDealVisible.length > 0 && nonHotDealVisible.every((p) => selectedToAdd.includes(p.id))
              ? "Deselect All Visible"
              : `Select All Visible (${nonHotDealVisible.length})`}
          </button>
        </div>

        {/* Product Selection Table */}
        <div className="table-responsive" style={{ maxHeight: "calc(100vh - 240px)", minHeight: "520px", overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "10px" }}>
          <table className="erp-table" style={{ margin: 0 }}>
            <thead style={{ position: "sticky", top: 0, zIndex: 2, background: "#f8fafc" }}>
              <tr>
                <th style={{ width: "44px", textAlign: "center" }}>Pick</th>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Hot Deal Status</th>
                <th style={{ textAlign: "right" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredCatalog.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "24px", color: "#64748b", fontSize: "0.85rem" }}>
                    No products match your search.
                  </td>
                </tr>
              ) : (
                filteredCatalog.map((p) => {
                  const isHot = Boolean(p.is_hot_deal);
                  const isChecked = selectedToAdd.includes(p.id);
                  return (
                    <tr key={p.id} style={{ background: isChecked ? "#f0f9ff" : undefined }}>
                      <td style={{ textAlign: "center" }}>
                        {!isHot ? (
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectToAdd(p.id)}
                            disabled={isUpdating}
                            style={{ width: "16px", height: "16px", cursor: "pointer" }}
                          />
                        ) : (
                          <i className="fa-solid fa-fire" style={{ color: "#ef4444", fontSize: "0.85rem" }} title="Already in Hot Deals"></i>
                        )}
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <img
                            src={getProductImage(p)}
                            alt={p.name}
                            style={{
                              width: "40px",
                              height: "40px",
                              objectFit: "cover",
                              borderRadius: "6px",
                              border: "1px solid #e2e8f0",
                              flexShrink: 0
                            }}
                          />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: "600", color: "#0f172a", fontSize: "0.84rem" }}>
                              {p.name}
                            </div>
                            <div style={{ fontSize: "0.72rem", color: "#94a3b8" }}>ID: {p.id}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontSize: "0.82rem", color: "#475569" }}>{p.category || "—"}</td>
                      <td style={{ fontSize: "0.84rem", fontWeight: "600", color: "#0f172a" }}>
                        ₹{Number(p.price || 0).toLocaleString("en-IN")}
                      </td>
                      <td style={{ fontSize: "0.82rem", color: (p.stock ?? 0) > 0 ? "#059669" : "#dc2626", fontWeight: "600" }}>
                        {p.stock ?? 0}
                      </td>
                      <td>
                        {isHot ? (
                          <span style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                            background: "#fef2f2",
                            color: "#b91c1c",
                            border: "1px solid #fecaca",
                            borderRadius: "20px",
                            padding: "2px 10px",
                            fontSize: "0.72rem",
                            fontWeight: "700"
                          }}>
                            <i className="fa-solid fa-fire"></i> Active
                          </span>
                        ) : (
                          <span style={{
                            display: "inline-flex",
                            alignItems: "center",
                            background: "#f1f5f9",
                            color: "#64748b",
                            borderRadius: "20px",
                            padding: "2px 10px",
                            fontSize: "0.72rem",
                            fontWeight: "600"
                          }}>
                            Not Listed
                          </span>
                        )}
                      </td>
                      <td style={{ textAlign: "right" }}>
                        {isHot ? (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => updateHotDealStatus([p.id], false)}
                            style={{
                              padding: "5px 12px",
                              borderRadius: "6px",
                              border: "1px solid #fecaca",
                              background: "#fef2f2",
                              color: "#dc2626",
                              fontSize: "0.74rem",
                              fontWeight: "700",
                              cursor: isUpdating ? "not-allowed" : "pointer",
                              whiteSpace: "nowrap"
                            }}
                          >
                            Remove
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => updateHotDealStatus([p.id], true)}
                            style={{
                              padding: "5px 12px",
                              borderRadius: "6px",
                              border: "1px solid #cbd5e1",
                              background: "#ffffff",
                              color: "#0f172a",
                              fontSize: "0.74rem",
                              fontWeight: "700",
                              cursor: isUpdating ? "not-allowed" : "pointer",
                              whiteSpace: "nowrap"
                            }}
                          >
                            + Add
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

