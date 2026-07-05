import { useState, useEffect } from "react";
import { plantsAPI } from "../api/plants";
import toast from "react-hot-toast";

const CARE_COLORS = {
  Easy: { bg: "bg-[#dcfce7]", color: "text-[#15803d]", icon: "" },
  Moderate: { bg: "bg-[#fef3c7]", color: "text-[#b45309]", icon: "" },
  Hard: { bg: "bg-[#fee2e2]", color: "text-[#b91c1c]", icon: "" },
};

const FILTERS = [
  { label: "All", value: "" },
  { label: "Easy", value: "Easy" },
  { label: "Moderate", value: "Moderate" },
  { label: "Hard", value: "Hard" },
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
  const [externalPage, setExternalPage] = useState(1);
  const [externalTotal, setExternalTotal] = useState(0);

  const totalPages = Math.ceil(externalTotal / 30);

  const fetchPlants = async (params = {}) => {
    setLoading(true);

    try {
      const res = await plantsAPI.list(params);

      const localPlants = res.data.results || [];

      if (localPlants.length > 0) {
        setPlants(localPlants);
        setExternalResults([]);
        return;
      }

      const query = params.search?.trim() || search.trim() || "plant";

      console.log("Loading Perenual:", query);

      const page = params.page || 1;
      const external = await plantsAPI.searchPerenual(query, page);

      console.log("PERENUAL:", external.data);

      setPlants([]);
      setExternalResults(external.data.results || []);
      setExternalTotal(external.data.total || 0);
      setExternalPage(external.data.page || 1);
    } catch (err) {
      console.error(err);

      setPlants([]);
      setExternalResults([]);

      toast.error("Unable to load plants.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlants({
      search: "plant",
    });
  }, []);

  const searchExternal = async (q, page = 1) => {
    if (!q.trim()) return;

    setExternalLoading(true);

    try {
      const res = await plantsAPI.searchPerenual(q, page);

      console.log("PERENUAL RESPONSE:", res.data);

      setExternalResults(res.data.results || []);
      setExternalTotal(res.data.total || 0);
      setExternalPage(res.data.page || page);
    } catch (err) {
      console.error("PERENUAL ERROR:", err);

      if (err.response) {
        console.log(err.response.status);
        console.log(err.response.data);
      }

      setExternalResults([]);
    } finally {
      setExternalLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setExternalPage(1);
    fetchPlants({
      search,
      care_level: careLevel,
      indoor: indoor || undefined,
    });
  };

  const handleCareFilter = (val) => {
    setCareLevel(val);
    fetchPlants({ search, care_level: val, indoor: indoor || undefined });
  };

  const handleReset = () => {
    setSearch("");
    setCareLevel("");
    setIndoor("");
    setExternalPage(1);
    fetchPlants();
  };

  const hasValidImage = (url) =>
    url && !url.includes("upgrade") && !url.includes("placeholder");

  const getCareStyles = (plant) => {
    const isExternal = !!plant.perenual_id;
    if (isExternal) {
      return { bg: "bg-[#EEF2FF]", color: "text-[#4338CA]", icon: "🌿" };
    }
    return CARE_COLORS[plant.care_level] || CARE_COLORS.Easy;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0fdf4] via-white to-[#f0fdf4]">
      {/* ── Header ──────────────────────────── */}
      <div className="relative bg-gradient-to-br from-[#14532d] via-[#15803d] to-[#16a34a] py-15 px-6 pb-20 overflow-hidden text-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(74,222,128,0.1)_0%,transparent_60%)]" />
        <div className="relative max-w-[600px] mx-auto flex flex-col items-center gap-4">
          <div className="bg-white/15 backdrop-blur-[8px] text-white px-[18px] py-1.5 rounded-[50px] text-[13px] font-semibold border border-white/20 animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards]">
            Plant Encyclopedia
          </div>
          <h1 className="text-[44px] font-extrabold text-white tracking-[-1px] animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards] opacity-0 [animation-delay:0.1s]">
            Discover Plants
          </h1>
          <p className="text-base text-white/80 animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards] opacity-0 [animation-delay:0.2s]">
            Browse our catalog of {plants.length || externalResults.length}+ plants with care guides
          </p>

          <form
            onSubmit={handleSearch}
            className="flex gap-2 w-full bg-white/12 backdrop-blur-[12px] border border-white/20 rounded-xl p-2 animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards] opacity-0 [animation-delay:0.3s]"
          >
            <div className="flex-1 flex items-center gap-2 bg-white rounded-lg px-3 py-0 text-base">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, type..."
                className="flex-1 border-none bg-transparent py-2.5 text-[15px] text-[#111827] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-[#f3f4f6] border-none rounded-full w-6 h-6 cursor-pointer text-xs text-[#6b7280] flex items-center justify-center flex-shrink-0"
                >
                  ✕
                </button>
              )}
            </div>
            <select
              value={indoor}
              onChange={(e) => setIndoor(e.target.value)}
              className="bg-white/15 border border-white/20 text-white px-3.5 py-2.5 rounded-lg text-[14px] cursor-pointer"
            >
              <option value="">All plants</option>
              <option value="true">Indoor</option>
              <option value="false">Outdoor</option>
            </select>
            <button
              type="submit"
              className="bg-white text-[#16a34a] px-5 py-2.5 rounded-lg text-[14px] font-bold cursor-pointer border-none flex-shrink-0 hover:bg-[#f0fdf4] transition-colors duration-200"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 py-8 pb-15">
        {/* Care level filters */}
        <div className="flex items-center gap-3 mb-7 flex-wrap animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards]">
          <span className="text-[14px] font-semibold text-[#374151] flex-shrink-0">
            Care level:
          </span>
          <div className="flex gap-2 flex-wrap">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => handleCareFilter(f.value)}
                className={`
                  px-4 py-1.5 rounded-[50px] text-[13px] font-semibold
                  transition-all duration-200 cursor-pointer
                  ${careLevel === f.value 
                    ? 'bg-[#16a34a] text-white border-[1.5px] border-[#16a34a] shadow-[0_4px_12px_rgba(22,163,74,0.3)]' 
                    : 'bg-white text-[#374151] border-[1.5px] border-[#e5e7eb] shadow-[0_1px_4px_rgba(0,0,0,0.06)]'
                  }
                `}
              >
                {f.label}
              </button>
            ))}
          </div>
          <span className="ml-auto text-[14px] text-[#9ca3af] font-medium">
            {plants.length + externalResults.length} result
            {plants.length + externalResults.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Plants grid */}
        {loading ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div
                key={i}
                className="h-[280px] rounded-2xl bg-gradient-to-r from-[#e5e7eb] via-[#f3f4f6] to-[#e5e7eb] bg-[length:200%_auto] animate-[shimmer_1.5s_linear_infinite]"
              />
            ))}
          </div>
        ) : plants.length === 0 && externalResults.length === 0 ? (
          <div className="text-center py-20 px-6 flex flex-col items-center gap-3">
            <span className="text-[56px] inline-block animate-[float_3s_ease-in-out_infinite]">🌱</span>
            <h3 className="text-[22px] font-bold text-[#111827]">No plants found</h3>
            <p className="text-base text-[#6b7280]">Try a different search term</p>
            <button
              onClick={handleReset}
              className="bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white px-6 py-2.5 rounded-[50px] text-[14px] font-bold cursor-pointer border-none mt-2 hover:shadow-[0_4px_16px_rgba(22,163,74,0.3)] transition-all duration-200"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5">
            {[...plants, ...externalResults].map((plant, i) => {
              const isExternal = !!plant.perenual_id;
              const care = getCareStyles(plant);

              return (
                <div
                  key={plant.id || plant.perenual_id}
                  className="bg-white rounded-2xl overflow-hidden border border-[rgba(20,83,45,0.06)] shadow-[0_2px_8px_rgba(20,83,45,0.06)] transition-transform duration-300 hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(20,83,45,0.1)] cursor-pointer animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards] opacity-0"
                  style={{ animationDelay: `${i * 0.04}s` }}
                  onClick={() => setSelected(plant)}
                >
                  {/* Image */}
                  <div className="h-[140px] bg-gradient-to-br from-[#dcfce7] to-[#bbf7d0] flex items-center justify-center relative overflow-hidden">
                    {hasValidImage(plant.image_url) ? (
                      <img
                        src={plant.image_url}
                        alt={plant.name}
                        className="w-full h-full object-cover absolute inset-0"
                        onError={(e) => {
                          e.target.style.display = "none";
                          e.target.nextSibling.style.display = "flex";
                        }}
                      />
                    ) : null}

                    <div
                      className={`
                        text-[48px] w-full h-full items-center justify-center absolute inset-0
                        ${hasValidImage(plant.image_url) ? 'hidden' : 'flex'}
                      `}
                    >
                      {isExternal ? "🌿" : "🌱"}
                    </div>

                    <div className={`absolute top-2.5 left-2.5 px-2.5 py-1 rounded-[50px] text-[11px] font-bold z-[1] ${care.bg} ${care.color}`}>
                      {isExternal ? "🌐 Perenual" : `${care.icon} ${plant.care_level}`}
                    </div>

                    {!isExternal && plant.indoor && (
                      <div className="absolute top-2.5 right-2.5 bg-white/90 text-[#374151] px-2.5 py-1 rounded-[50px] text-[11px] font-semibold z-[1]">
                        🏠 Indoor
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4 flex flex-col gap-1.5">
                    <h3 className="text-[15px] font-bold text-[#111827]">{plant.name}</h3>
                    <p className="text-xs text-[#9ca3af] italic">{plant.scientific_name}</p>
                    {!isExternal && <p className="text-xs text-[#6b7280]">{plant.family}</p>}

                    <div className="flex gap-1.5 flex-wrap mt-1">
                      {(plant.water_frequency || plant.watering) && (
                        <div className="text-[11px] text-[#374151] bg-[#f3f4f6] px-2 py-0.5 rounded-md font-medium">
                          💧 {plant.water_frequency || plant.watering}
                        </div>
                      )}
                      {plant.sunlight && (
                        <div className="text-[11px] text-[#374151] bg-[#f3f4f6] px-2 py-0.5 rounded-md font-medium">
                          ☀️ {Array.isArray(plant.sunlight) ? plant.sunlight.join(", ") : plant.sunlight}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-center mt-2 pt-2 border-t border-[#f3f4f6]">
                      {isExternal ? (
                        <span className="text-xs text-[#16a34a] font-semibold">
                          View details →
                        </span>
                      ) : plant.toxic_to_pets ? (
                        <span className="text-[11px] text-[#b91c1c] bg-[#fee2e2] px-2 py-0.5 rounded-md font-semibold">
                          ⚠️ Toxic to pets
                        </span>
                      ) : (
                        <span className="text-[11px] text-[#15803d] bg-[#dcfce7] px-2 py-0.5 rounded-md font-semibold">
                          ✅ Pet safe
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination for external results */}
        {externalResults.length > 0 && totalPages > 1 && (
          <div className="flex justify-center gap-3 mt-6">
            <button
              disabled={externalPage === 1}
              onClick={() => {
                const p = externalPage - 1;
                searchExternal(search || "plant", p);
              }}
              className={`
                px-4 py-2 rounded-lg text-[14px] font-semibold border-none
                ${externalPage === 1 
                  ? 'bg-[#e5e7eb] text-[#9ca3af] cursor-not-allowed' 
                  : 'bg-[#16a34a] text-white cursor-pointer hover:bg-[#15803d] transition-colors duration-200'
                }
              `}
            >
              Previous
            </button>

            <span className="flex items-center text-[14px] text-[#374151] font-medium">
              Page {externalPage} of {totalPages}
            </span>

            <button
              disabled={externalPage === totalPages}
              onClick={() => {
                const p = externalPage + 1;
                searchExternal(search || "plant", p);
              }}
              className={`
                px-4 py-2 rounded-lg text-[14px] font-semibold border-none
                ${externalPage === totalPages 
                  ? 'bg-[#e5e7eb] text-[#9ca3af] cursor-not-allowed' 
                  : 'bg-[#16a34a] text-white cursor-pointer hover:bg-[#15803d] transition-colors duration-200'
                }
              `}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* ── Plant Detail Modal ───────────────── */}
      {selected && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-[4px] flex items-center justify-center z-[1000] p-6"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-[520px] max-h-[85vh] overflow-y-auto relative animate-[scaleIn_0.3s_cubic-bezier(0.16,1,0.3,1)_forwards]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-4 right-4 bg-white/90 border-none rounded-full w-9 h-9 cursor-pointer text-[14px] text-[#374151] font-bold z-10 flex items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.15)] hover:bg-white transition-colors duration-200"
              onClick={() => setSelected(null)}
            >
              ✕
            </button>

            {/* Modal image */}
            <div className="h-[200px] bg-gradient-to-br from-[#dcfce7] to-[#bbf7d0] flex items-center justify-center relative rounded-t-2xl overflow-hidden">
              {hasValidImage(selected.image_url) ? (
                <img
                  src={selected.image_url}
                  alt={selected.name}
                  className="w-full h-full object-cover absolute inset-0"
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.nextSibling.style.display = "flex";
                  }}
                />
              ) : null}
              <div
                className={`
                  text-[64px] items-center justify-center w-full h-full absolute inset-0
                  ${hasValidImage(selected.image_url) ? 'hidden' : 'flex'}
                `}
                style={{ background: "linear-gradient(145deg, #dcfce7, #bbf7d0)" }}
              >
                🌱
              </div>
              <div className={`absolute bottom-4 left-4 px-3.5 py-1.5 rounded-[50px] text-[13px] font-bold z-[1] backdrop-blur-[8px] ${(CARE_COLORS[selected.care_level] || CARE_COLORS.Easy).bg} ${(CARE_COLORS[selected.care_level] || CARE_COLORS.Easy).color}`}>
                {(CARE_COLORS[selected.care_level] || CARE_COLORS.Easy).icon} {selected.care_level || "Easy"} care
              </div>
            </div>

            {/* Modal content */}
            <div className="p-6 flex flex-col gap-3">
              <h2 className="text-2xl font-extrabold text-[#111827]">{selected.name}</h2>
              <p className="text-[14px] text-[#9ca3af] italic">{selected.scientific_name}</p>
              <p className="text-[13px] text-[#6b7280]">{selected.family}</p>

              {selected.description && (
                <p className="text-[15px] text-[#4b5563] leading-[1.7] bg-[#f9fafb] px-3.5 py-3.5 rounded-xl">
                  {selected.description}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2.5 mt-1">
                {[
                  { icon: "☀️", label: "Sunlight", val: selected.sunlight },
                  { icon: "💧", label: "Watering", val: selected.water_frequency },
                  { icon: "🌡️", label: "Temperature", val: selected.temperature },
                  { icon: "💦", label: "Humidity", val: selected.humidity },
                ].map(
                  (item) =>
                    item.val && (
                      <div key={item.label} className="flex items-start gap-2.5 bg-[#f0fdf4] p-3 rounded-xl border border-[#bbf7d0]">
                        <span className="text-xl flex-shrink-0">{item.icon}</span>
                        <div>
                          <p className="text-[11px] text-[#6b7280] font-semibold uppercase mb-0.5">
                            {item.label}
                          </p>
                          <p className="text-[13px] text-[#111827] font-medium">{item.val}</p>
                        </div>
                      </div>
                    )
                )}
              </div>

              <div className="flex flex-wrap gap-2 mt-1">
                {selected.toxic_to_pets ? (
                  <span className="text-[11px] text-[#b91c1c] bg-[#fee2e2] px-3 py-1 rounded-[50px] font-semibold">
                    ⚠️ Toxic to pets
                  </span>
                ) : (
                  <span className="text-[11px] text-[#15803d] bg-[#dcfce7] px-3 py-1 rounded-[50px] font-semibold">
                    ✅ Pet safe
                  </span>
                )}
                {selected.indoor && (
                  <span className="bg-[#e0f2fe] text-[#0369a1] px-3 py-1 rounded-[50px] text-xs font-semibold">
                    🏠 Indoor plant
                  </span>
                )}
                {selected.tags?.map((tag) => (
                  <span key={tag} className="bg-[#f3f4f6] text-[#6b7280] px-2.5 py-1 rounded-[50px] text-xs font-medium">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
      `}</style>
    </div>
  );
}