import { useState, useEffect } from "react";
import { plantsAPI } from "../api/plants";
import toast from "react-hot-toast";

const CARE_COLORS = {
  Easy: { bg: "#dcfce7", color: "#15803d", icon: "😊" },
  Moderate: { bg: "#fef3c7", color: "#b45309", icon: "🤔" },
  Hard: { bg: "#fee2e2", color: "#b91c1c", icon: "😰" },
};

const FILTERS = [
  { label: "All", value: "" },
  { label: "😊 Easy", value: "Easy" },
  { label: "🤔 Moderate", value: "Moderate" },
  { label: "😰 Hard", value: "Hard" },
];

export default function PlantsPage() {
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [careLevel, setCareLevel] = useState("");
  const [indoor, setIndoor] = useState("");
  const [selected, setSelected] = useState(null);
  const [externalResults, setExternalResults] = useState([]);
  const [externalLoading, setExternalLoading] = useState(false);

  const fetchPlants = async (params = {}) => {
    setLoading(true);
    try {
      const res = await plantsAPI.list(params);
      setPlants(res.data.results);
    } catch {
      toast.error("Failed to load plants");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlants();
  }, []);

  const searchExternal = async (q) => {
    if (!q.trim()) return;
    setExternalLoading(true);
    try {
      const res = await plantsAPI.searchPerenual(q);
      setExternalResults(res.data.results || []);
    } catch {
      setExternalResults([]);
    } finally {
      setExternalLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPlants({ search, care_level: careLevel, indoor: indoor || undefined });
    if (search.trim()) searchExternal(search);
    else setExternalResults([]);
  };

  const handleCareFilter = (val) => {
    setCareLevel(val);
    fetchPlants({ search, care_level: val, indoor: indoor || undefined });
  };

  const handleReset = () => {
    setSearch("");
    setCareLevel("");
    setIndoor("");
    setExternalResults([]);
    fetchPlants();
  };

  const hasValidImage = (url) =>
    url && !url.includes("upgrade") && !url.includes("placeholder");

  return (
    <div className="nature-bg" style={styles.page}>
      {/* ── Header ──────────────────────────── */}
      <div style={styles.header}>
        <div style={styles.headerBg} />
        <div style={styles.headerContent}>
          <div className="fade-up" style={styles.headerBadge}>
            🌿 Plant Encyclopedia
          </div>
          <h1 className="fade-up stagger-1" style={styles.headerTitle}>
            Discover Plants
          </h1>
          <p className="fade-up stagger-2" style={styles.headerSubtitle}>
            Browse our catalog of {plants.length}+ plants with care guides
          </p>

          <form
            className="fade-up stagger-3"
            onSubmit={handleSearch}
            style={styles.searchForm}
          >
            <div style={styles.searchInputWrapper}>
              <span>🔍</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, type..."
                style={styles.searchInput}
              />
              {search && (
                <button
                  type="button"
                  onClick={handleReset}
                  style={styles.clearBtn}
                >
                  ✕
                </button>
              )}
            </div>
            <select
              value={indoor}
              onChange={(e) => setIndoor(e.target.value)}
              style={styles.searchSelect}
            >
              <option value="">All plants</option>
              <option value="true">🏠 Indoor</option>
              <option value="false">🌤️ Outdoor</option>
            </select>
            <button type="submit" style={styles.searchBtn}>
              Search
            </button>
          </form>
        </div>
      </div>

      <div style={styles.container}>
        {/* Care level filters */}
        <div className="fade-up" style={styles.filterRow}>
          <span style={styles.filterLabel}>Care level:</span>
          <div style={styles.filterChips}>
            {FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => handleCareFilter(f.value)}
                style={{
                  ...styles.filterChip,
                  background: careLevel === f.value ? "#16a34a" : "#ffffff",
                  color: careLevel === f.value ? "#ffffff" : "#374151",
                  boxShadow:
                    careLevel === f.value
                      ? "0 4px 12px rgba(22,163,74,0.3)"
                      : "0 1px 4px rgba(0,0,0,0.06)",
                  border:
                    careLevel === f.value
                      ? "1.5px solid #16a34a"
                      : "1.5px solid #e5e7eb",
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
          <span style={styles.resultCount}>
            {plants.length} result{plants.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Plants grid */}
        {loading ? (
          <div style={styles.skeletonGrid}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="skeleton" style={styles.skeletonCard} />
            ))}
          </div>
        ) : plants.length === 0 && externalResults.length === 0 ? (
          <div style={styles.empty}>
            <span style={styles.emptyIcon} className="float">
              🌱
            </span>
            <h3 style={styles.emptyTitle}>No plants found</h3>
            <p style={styles.emptyText}>Try a different search term</p>
            <button onClick={handleReset} style={styles.resetBtn}>
              Clear filters
            </button>
          </div>
        ) : (
          <div style={styles.grid}>
            {plants.map((plant, i) => {
              const care = CARE_COLORS[plant.care_level] || CARE_COLORS.Easy;
              return (
                <div
                  key={plant.id}
                  className="fade-up card-hover"
                  style={{
                    ...styles.plantCard,
                    animationDelay: `${i * 0.04}s`,
                    opacity: 0,
                  }}
                  onClick={() => setSelected(plant)}
                >
                  {/* Image area */}
                  <div style={styles.plantImageArea}>
                    {hasValidImage(plant.image_url) ? (
                      <img
                        src={plant.image_url}
                        alt={plant.name}
                        style={styles.plantImage}
                        onError={(e) => {
                          e.target.style.display = "none";
                          e.target.nextSibling.style.display = "flex";
                        }}
                      />
                    ) : null}
                    <div
                      style={{
                        ...styles.plantEmojiWrapper,
                        display: hasValidImage(plant.image_url)
                          ? "none"
                          : "flex",
                      }}
                    >
                      🌱
                    </div>
                    <div
                      style={{
                        ...styles.careBadge,
                        background: care.bg,
                        color: care.color,
                      }}
                    >
                      {care.icon} {plant.care_level}
                    </div>
                    {plant.indoor && (
                      <div style={styles.indoorBadge}>🏠 Indoor</div>
                    )}
                  </div>

                  {/* Content */}
                  <div style={styles.plantContent}>
                    <h3 style={styles.plantName}>{plant.name}</h3>
                    <p style={styles.scientificName}>
                      {plant.scientific_name}
                    </p>
                    <p style={styles.plantFamily}>{plant.family}</p>
                    <div style={styles.plantDetails}>
                      {plant.water_frequency && (
                        <div style={styles.detailChip}>
                          💧{" "}
                          {plant.water_frequency
                            .split(" ")
                            .slice(0, 3)
                            .join(" ")}
                        </div>
                      )}
                      {plant.sunlight && (
                        <div style={styles.detailChip}>
                          ☀️{" "}
                          {plant.sunlight.split(" ").slice(0, 2).join(" ")}
                        </div>
                      )}
                    </div>
                    <div style={styles.plantFooter}>
                      {plant.toxic_to_pets ? (
                        <span style={styles.toxicTag}>⚠️ Toxic to pets</span>
                      ) : (
                        <span style={styles.safeTag}>✅ Pet safe</span>
                      )}
                      <span style={styles.viewMore}>View care guide →</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* External results */}
        {search && (externalResults.length > 0 || externalLoading) && (
          <div style={styles.externalSection}>
            <div style={styles.externalHeader}>
              <h2 style={styles.externalTitle}>
                🌐 More from Perenual database
              </h2>
              <span style={styles.externalBadge}>External</span>
            </div>

            {externalLoading ? (
              <div style={styles.skeletonGrid}>
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="skeleton"
                    style={styles.skeletonCard}
                  />
                ))}
              </div>
            ) : (
              <div style={styles.grid}>
                {externalResults.map((plant) => (
                  <div
                    key={plant.perenual_id}
                    className="card-hover"
                    style={styles.externalCard}
                    onClick={() => setSelected(plant)}
                  >
                    <div style={styles.externalImageArea}>
                      {hasValidImage(plant.image_url) ? (
                        <img
                          src={plant.image_url}
                          alt={plant.name}
                          style={styles.externalImage}
                          onError={(e) => {
                            e.target.style.display = "none";
                            e.target.nextSibling.style.display = "flex";
                          }}
                        />
                      ) : null}
                      <div
                        style={{
                          ...styles.plantEmojiWrapper,
                          display: hasValidImage(plant.image_url)
                            ? "none"
                            : "flex",
                          fontSize: "48px",
                        }}
                      >
                        🌿
                      </div>
                      <div style={styles.perenualBadge}>Perenual</div>
                    </div>
                    <div style={styles.plantContent}>
                      <h3 style={styles.plantName}>{plant.name}</h3>
                      <p style={styles.scientificName}>
                        {plant.scientific_name}
                      </p>
                      {plant.watering && (
                        <div style={styles.detailChip}>
                          💧 {plant.watering}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Plant Detail Modal ───────────────── */}
      {selected && (
        <div style={styles.overlay} onClick={() => setSelected(null)}>
          <div
            style={styles.modal}
            className="scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              style={styles.closeBtn}
              onClick={() => setSelected(null)}
            >
              ✕
            </button>

            {/* Modal image */}
            <div style={styles.modalImageArea}>
              {hasValidImage(selected.image_url) ? (
                <img
                  src={selected.image_url}
                  alt={selected.name}
                  style={styles.modalImage}
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.nextSibling.style.display = "flex";
                  }}
                />
              ) : null}
              <div
                style={{
                  fontSize: "64px",
                  display: hasValidImage(selected.image_url) ? "none" : "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "100%",
                  height: "100%",
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(145deg, #dcfce7, #bbf7d0)",
                }}
              >
                🌱
              </div>
              <div
                style={{
                  ...styles.modalCareBadge,
                  background: (
                    CARE_COLORS[selected.care_level] || CARE_COLORS.Easy
                  ).bg,
                  color: (
                    CARE_COLORS[selected.care_level] || CARE_COLORS.Easy
                  ).color,
                }}
              >
                {(CARE_COLORS[selected.care_level] || CARE_COLORS.Easy).icon}{" "}
                {selected.care_level || "Easy"} care
              </div>
            </div>

            {/* Modal content */}
            <div style={styles.modalContent}>
              <h2 style={styles.modalTitle}>{selected.name}</h2>
              <p style={styles.modalScientific}>{selected.scientific_name}</p>
              <p style={styles.modalFamily}>{selected.family}</p>

              {selected.description && (
                <p style={styles.modalDesc}>{selected.description}</p>
              )}

              <div style={styles.careGrid}>
                {[
                  { icon: "☀️", label: "Sunlight", val: selected.sunlight },
                  {
                    icon: "💧",
                    label: "Watering",
                    val: selected.water_frequency,
                  },
                  {
                    icon: "🌡️",
                    label: "Temperature",
                    val: selected.temperature,
                  },
                  { icon: "💦", label: "Humidity", val: selected.humidity },
                ].map(
                  (item) =>
                    item.val && (
                      <div key={item.label} style={styles.careCard}>
                        <span style={styles.careIcon}>{item.icon}</span>
                        <div>
                          <p style={styles.careLabel}>{item.label}</p>
                          <p style={styles.careVal}>{item.val}</p>
                        </div>
                      </div>
                    )
                )}
              </div>

              <div style={styles.modalTags}>
                {selected.toxic_to_pets ? (
                  <span style={styles.toxicTag}>⚠️ Toxic to pets</span>
                ) : (
                  <span style={styles.safeTag}>✅ Pet safe</span>
                )}
                {selected.indoor && (
                  <span style={styles.indoorTag}>🏠 Indoor plant</span>
                )}
                {selected.tags?.map((tag) => (
                  <span key={tag} style={styles.tag}>
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .fade-up { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) forwards; }
        .scale-in { animation: scaleIn 0.3s cubic-bezier(0.16,1,0.3,1) forwards; }
        .card-hover { transition: transform 0.3s, box-shadow 0.3s; cursor: pointer; }
        .card-hover:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(20,83,45,0.1); }
        .float { animation: float 3s ease-in-out infinite; }
        .skeleton { background: linear-gradient(90deg,#e5e7eb 25%,#f3f4f6 50%,#e5e7eb 75%); background-size: 200% auto; animation: shimmer 1.5s linear infinite; border-radius: 16px; }
        .stagger-1 { animation-delay: 0.1s; opacity: 0; }
        .stagger-2 { animation-delay: 0.2s; opacity: 0; }
        .stagger-3 { animation-delay: 0.3s; opacity: 0; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes scaleIn { from{opacity:0;transform:scale(0.95)} to{opacity:1;transform:scale(1)} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
      `}</style>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh" },
  header: {
    position: "relative",
    background: "linear-gradient(145deg, #14532d, #15803d, #16a34a)",
    padding: "60px 24px 80px",
    overflow: "hidden",
    textAlign: "center",
  },
  headerBg: {
    position: "absolute",
    inset: 0,
    background:
      "radial-gradient(circle at 30% 50%, rgba(74,222,128,0.1) 0%, transparent 60%)",
  },
  headerContent: {
    position: "relative",
    maxWidth: "600px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
  },
  headerBadge: {
    background: "rgba(255,255,255,0.15)",
    backdropFilter: "blur(8px)",
    color: "#ffffff",
    padding: "6px 18px",
    borderRadius: "50px",
    fontSize: "13px",
    fontWeight: "600",
    border: "1px solid rgba(255,255,255,0.2)",
  },
  headerTitle: {
    fontSize: "44px",
    fontWeight: "800",
    color: "#ffffff",
    letterSpacing: "-1px",
  },
  headerSubtitle: {
    fontSize: "16px",
    color: "rgba(255,255,255,0.8)",
  },
  searchForm: {
    display: "flex",
    gap: "8px",
    width: "100%",
    background: "rgba(255,255,255,0.12)",
    backdropFilter: "blur(12px)",
    border: "1px solid rgba(255,255,255,0.2)",
    borderRadius: "14px",
    padding: "8px",
  },
  searchInputWrapper: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "#ffffff",
    borderRadius: "8px",
    padding: "0 12px",
    fontSize: "16px",
  },
  searchInput: {
    flex: 1,
    border: "none",
    background: "transparent",
    padding: "10px 0",
    fontSize: "15px",
    color: "#111827",
  },
  clearBtn: {
    background: "#f3f4f6",
    border: "none",
    borderRadius: "50%",
    width: "24px",
    height: "24px",
    cursor: "pointer",
    fontSize: "12px",
    color: "#6b7280",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  searchSelect: {
    background: "rgba(255,255,255,0.15)",
    border: "1px solid rgba(255,255,255,0.2)",
    color: "#ffffff",
    padding: "10px 14px",
    borderRadius: "8px",
    fontSize: "14px",
    cursor: "pointer",
  },
  searchBtn: {
    background: "#ffffff",
    color: "#16a34a",
    padding: "10px 20px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    border: "none",
    flexShrink: 0,
  },
  container: {
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "32px 24px 60px",
  },
  filterRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "28px",
    flexWrap: "wrap",
  },
  filterLabel: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#374151",
    flexShrink: 0,
  },
  filterChips: { display: "flex", gap: "8px", flexWrap: "wrap" },
  filterChip: {
    padding: "7px 16px",
    borderRadius: "50px",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  resultCount: {
    marginLeft: "auto",
    fontSize: "14px",
    color: "#9ca3af",
    fontWeight: "500",
  },
  skeletonGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: "20px",
  },
  skeletonCard: { height: "280px" },
  empty: {
    textAlign: "center",
    padding: "80px 24px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
  },
  emptyIcon: { fontSize: "56px" },
  emptyTitle: { fontSize: "22px", fontWeight: "700", color: "#111827" },
  emptyText: { fontSize: "16px", color: "#6b7280" },
  resetBtn: {
    background: "linear-gradient(135deg, #16a34a, #22c55e)",
    color: "#ffffff",
    padding: "10px 24px",
    borderRadius: "50px",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    border: "none",
    marginTop: "8px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: "20px",
  },
  plantCard: {
    background: "#ffffff",
    borderRadius: "16px",
    overflow: "hidden",
    border: "1px solid rgba(20,83,45,0.06)",
    boxShadow: "0 2px 8px rgba(20,83,45,0.06)",
  },
  plantImageArea: {
    height: "140px",
    background: "linear-gradient(145deg, #dcfce7, #bbf7d0)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
  },
  plantImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    position: "absolute",
    inset: 0,
  },
  plantEmojiWrapper: {
    fontSize: "48px",
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    position: "absolute",
    inset: 0,
  },
  careBadge: {
    position: "absolute",
    top: "10px",
    left: "10px",
    padding: "4px 10px",
    borderRadius: "50px",
    fontSize: "11px",
    fontWeight: "700",
    zIndex: 1,
  },
  indoorBadge: {
    position: "absolute",
    top: "10px",
    right: "10px",
    background: "rgba(255,255,255,0.9)",
    color: "#374151",
    padding: "4px 10px",
    borderRadius: "50px",
    fontSize: "11px",
    fontWeight: "600",
    zIndex: 1,
  },
  plantContent: {
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  plantName: { fontSize: "15px", fontWeight: "700", color: "#111827" },
  scientificName: {
    fontSize: "12px",
    color: "#9ca3af",
    fontStyle: "italic",
  },
  plantFamily: { fontSize: "12px", color: "#6b7280" },
  plantDetails: {
    display: "flex",
    gap: "6px",
    flexWrap: "wrap",
    marginTop: "4px",
  },
  detailChip: {
    fontSize: "11px",
    color: "#374151",
    background: "#f3f4f6",
    padding: "3px 8px",
    borderRadius: "6px",
    fontWeight: "500",
  },
  plantFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "8px",
    paddingTop: "8px",
    borderTop: "1px solid #f3f4f6",
  },
  toxicTag: {
    fontSize: "11px",
    color: "#b91c1c",
    background: "#fee2e2",
    padding: "3px 8px",
    borderRadius: "6px",
    fontWeight: "600",
  },
  safeTag: {
    fontSize: "11px",
    color: "#15803d",
    background: "#dcfce7",
    padding: "3px 8px",
    borderRadius: "6px",
    fontWeight: "600",
  },
  viewMore: {
    fontSize: "12px",
    color: "#16a34a",
    fontWeight: "600",
  },
  externalSection: { marginTop: "48px" },
  externalHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "20px",
    paddingTop: "32px",
    borderTop: "2px dashed #e5e7eb",
  },
  externalTitle: { fontSize: "20px", fontWeight: "700", color: "#111827" },
  externalBadge: {
    background: "#ede9fe",
    color: "#7c3aed",
    padding: "4px 12px",
    borderRadius: "50px",
    fontSize: "12px",
    fontWeight: "700",
  },
  externalCard: {
    background: "#ffffff",
    borderRadius: "16px",
    overflow: "hidden",
    border: "1px solid rgba(124,58,237,0.1)",
    boxShadow: "0 2px 8px rgba(124,58,237,0.06)",
  },
  externalImageArea: {
    height: "140px",
    position: "relative",
    overflow: "hidden",
    background: "#f5f3ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  externalImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    position: "absolute",
    inset: 0,
  },
  perenualBadge: {
    position: "absolute",
    top: "10px",
    right: "10px",
    background: "#ede9fe",
    color: "#7c3aed",
    padding: "3px 10px",
    borderRadius: "50px",
    fontSize: "11px",
    fontWeight: "700",
    zIndex: 1,
  },
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.6)",
    backdropFilter: "blur(4px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "24px",
  },
  modal: {
    background: "#ffffff",
    borderRadius: "24px",
    width: "100%",
    maxWidth: "520px",
    maxHeight: "85vh",
    overflowY: "auto",
    position: "relative",
  },
  closeBtn: {
    position: "absolute",
    top: "16px",
    right: "16px",
    background: "rgba(255,255,255,0.9)",
    border: "none",
    borderRadius: "50%",
    width: "36px",
    height: "36px",
    cursor: "pointer",
    fontSize: "14px",
    color: "#374151",
    fontWeight: "700",
    zIndex: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
  },
  modalImageArea: {
    height: "200px",
    background: "linear-gradient(145deg, #dcfce7, #bbf7d0)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    borderRadius: "24px 24px 0 0",
    overflow: "hidden",
  },
  modalImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    position: "absolute",
    inset: 0,
  },
  modalCareBadge: {
    position: "absolute",
    bottom: "16px",
    left: "16px",
    padding: "6px 14px",
    borderRadius: "50px",
    fontSize: "13px",
    fontWeight: "700",
    zIndex: 1,
    backdropFilter: "blur(8px)",
  },
  modalContent: {
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  modalTitle: { fontSize: "24px", fontWeight: "800", color: "#111827" },
  modalScientific: {
    fontSize: "14px",
    color: "#9ca3af",
    fontStyle: "italic",
  },
  modalFamily: { fontSize: "13px", color: "#6b7280" },
  modalDesc: {
    fontSize: "15px",
    color: "#4b5563",
    lineHeight: "1.7",
    background: "#f9fafb",
    padding: "14px",
    borderRadius: "12px",
  },
  careGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    marginTop: "4px",
  },
  careCard: {
    display: "flex",
    alignItems: "flex-start",
    gap: "10px",
    background: "#f0fdf4",
    padding: "12px",
    borderRadius: "12px",
    border: "1px solid #bbf7d0",
  },
  careIcon: { fontSize: "20px", flexShrink: 0 },
  careLabel: {
    fontSize: "11px",
    color: "#6b7280",
    fontWeight: "600",
    textTransform: "uppercase",
    marginBottom: "2px",
  },
  careVal: { fontSize: "13px", color: "#111827", fontWeight: "500" },
  modalTags: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginTop: "4px",
  },
  indoorTag: {
    background: "#e0f2fe",
    color: "#0369a1",
    padding: "4px 12px",
    borderRadius: "50px",
    fontSize: "12px",
    fontWeight: "600",
  },
  tag: {
    background: "#f3f4f6",
    color: "#6b7280",
    padding: "4px 10px",
    borderRadius: "50px",
    fontSize: "12px",
    fontWeight: "500",
  },
};