"use client";

import { useState, useMemo, useEffect } from "react";
import PekerjaCard, { type PekerjaProps } from "@/components/PekerjaApp/PekerjaCard";
import { Search, Filter, RefreshCw } from "lucide-react";

const CATEGORIES = [
  "Semua",
  "Asisten Rumah Tangga",
  "Baby Sitter",
  "Perawat Lansia",
  "Supir",
  "Tukang Kebun",
];

function normalizeCategory(cat?: string): string {
  if (!cat) return "Semua";
  const decoded = decodeURIComponent(cat).trim();
  const lower = decoded.toLowerCase().replace(/[-_]/g, " ");
  if (lower === "art" || lower.includes("asisten")) return "Asisten Rumah Tangga";
  if (lower.includes("baby") || lower.includes("sitter") || lower.includes("nanny")) return "Baby Sitter";
  if (lower.includes("lansia") || lower.includes("perawat")) return "Perawat Lansia";
  if (lower.includes("supir") || lower.includes("driver")) return "Supir";
  if (lower.includes("kebun")) return "Tukang Kebun";

  const found = CATEGORIES.find((c) => c.toLowerCase() === lower);
  return found || decoded;
}

export default function PekerjaCatalogClient({
  initialWorkers,
  initialCategory,
  initialSearch,
}: {
  initialWorkers: PekerjaProps[];
  initialCategory: string;
  initialSearch: string;
}) {
  const [selectedCategory, setSelectedCategory] = useState(() => normalizeCategory(initialCategory));
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedStatus, setSelectedStatus] = useState("Semua");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 9;

  useEffect(() => {
    setSelectedCategory(normalizeCategory(initialCategory));
    setCurrentPage(1);
  }, [initialCategory]);

  useEffect(() => {
    setSearchQuery(initialSearch);
    setCurrentPage(1);
  }, [initialSearch]);

  const filteredWorkers = useMemo(() => {
    return initialWorkers.filter((worker) => {
      // Filter Category
      if (selectedCategory !== "Semua") {
        const normSelected = normalizeCategory(selectedCategory);
        const normWorker = normalizeCategory(worker.kategori);

        const matchesCategory =
          normWorker === normSelected ||
          worker.kategori?.toLowerCase() === selectedCategory.toLowerCase() ||
          (normSelected === "Baby Sitter" && worker.kategori?.toLowerCase().includes("baby")) ||
          (normSelected === "Perawat Lansia" && worker.kategori?.toLowerCase().includes("lansia")) ||
          (normSelected === "Asisten Rumah Tangga" &&
            (worker.kategori?.toLowerCase().includes("asisten") ||
             worker.kategori?.toLowerCase() === "art"));
        if (!matchesCategory) return false;
      }

      // Filter Status
      if (selectedStatus !== "Semua") {
        if (worker.status !== selectedStatus) return false;
      }

      // Filter Search Query
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase();
        const matchesName = worker.nama?.toLowerCase().includes(query);
        const matchesSkill = worker.keahlian_khusus?.toLowerCase().includes(query);
        const matchesLocation = worker.lokasi?.toLowerCase().includes(query);
        if (!matchesName && !matchesSkill && !matchesLocation) return false;
      }

      return true;
    });
  }, [initialWorkers, selectedCategory, selectedStatus, searchQuery]);

  const totalPages = Math.ceil(filteredWorkers.length / ITEMS_PER_PAGE);
  const paginatedWorkers = filteredWorkers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handleStatusChange = (status: string) => {
    setSelectedStatus(status);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSelectedCategory("Semua");
    setSelectedStatus("Semua");
    setSearchQuery("");
    setCurrentPage(1);
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Category Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory.toLowerCase() === cat.toLowerCase();
          return (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`px-5 py-2.5 rounded-full text-xs font-semibold transition-all ${
                isActive
                  ? "bg-[#0B4F42] text-white shadow-sm"
                  : "bg-white text-on-surface-variant hover:bg-[#EBF4E7] hover:text-[#0B4F42] border border-[#D5E8D0]"
              }`}
            >
              {cat === "Baby Sitter" ? "Baby Sitter & Nanny" : cat}
            </button>
          );
        })}
      </div>

      {/* Filter bar with Declarative WebMCP Form */}
      <form
        toolname="cariKatalogPekerja"
        tooldescription="Cari dan saring katalog pekerja rumah tangga (ART, Baby Sitter, Perawat Lansia) berdasarkan kata kunci nama, keahlian khusus, dan status ketersediaan."
        onSubmit={(e) => {
          e.preventDefault();
          const native = e.nativeEvent as any;
          if (native?.agentInvoked && typeof native?.respondWith === "function") {
            native.respondWith(
              Promise.resolve({
                status: "success",
                totalDitemukan: filteredWorkers.length,
                kriteria: {
                  kategori: selectedCategory,
                  kataKunci: searchQuery || "Semua",
                  status: selectedStatus,
                },
              })
            );
          }
        }}
        className="bg-white p-4 sm:p-6 rounded-2xl border border-[#D5E8D0] shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center"
      >
        {/* Search */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant/60" />
          <input
            type="text"
            name="searchQuery"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Cari berdasarkan nama, keahlian, atau lokasi..."
            toolparamdescription="Kata kunci pencarian keahlian khusus (contoh: masak masakan rumahan, rawat newborn, lansia stroke), nama pekerja, atau lokasi"
            className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl py-2.5 pl-10 pr-4 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-[#0B4F42]/20 transition-all"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <label htmlFor="statusKetersediaan" className="text-xs font-semibold text-[#14201D] whitespace-nowrap">
            Status:
          </label>
          <select
            id="statusKetersediaan"
            name="statusKetersediaan"
            aria-label="Filter Status Ketersediaan Pekerja"
            toolparamdescription="Pilihan filter status ketersediaan kandidat tenaga kerja: Semua, Tersedia Siap Kerja, atau Akan Tersedia"
            value={selectedStatus}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-2.5 text-xs font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-[#0B4F42]/20 cursor-pointer w-full md:w-auto"
          >
            <option value="Semua">Semua Status Ketersediaan</option>
            <option value="Tersedia">Tersedia Siap Kerja</option>
            <option value="Akan Tersedia">Akan Tersedia (Inden)</option>
          </select>

          {(searchQuery || selectedCategory !== "Semua" || selectedStatus !== "Semua") && (
            <button
              type="button"
              onClick={resetFilters}
              className="p-2 text-[#0B4F42] hover:bg-[#EBF4E7] rounded-xl transition-colors shrink-0"
              title="Reset Filter"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>

      {/* Grid Workers */}
      {filteredWorkers.length > 0 ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#14201D]">
              Daftar Kandidat Terverifikasi
            </h2>
            <p className="text-xs font-medium text-[#404945]">
              Menampilkan {paginatedWorkers.length} dari {filteredWorkers.length} profil kandidat
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedWorkers.map((worker) => (
              <PekerjaCard key={worker.id} pekerja={worker} />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-8">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 text-sm font-medium text-on-surface-variant bg-white border border-outline-variant/40 rounded-xl hover:bg-surface-container-low disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Sebelumnya
              </button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const page = idx + 1;
                  const isActive = page === currentPage;
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-9 h-9 rounded-xl text-sm font-semibold transition-colors ${
                        isActive
                          ? "bg-[#0B4F42] text-white border border-[#0B4F42]"
                          : "bg-white text-on-surface-variant border border-outline-variant/40 hover:bg-surface-container-low"
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 text-sm font-medium text-on-surface-variant bg-white border border-outline-variant/40 rounded-xl hover:bg-surface-container-low disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Selanjutnya
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#D5E8D0] shadow-sm space-y-3">
          <h2 className="font-serif text-2xl font-bold text-[#14201D]">Kandidat Tidak Ditemukan</h2>
          <p className="text-sm text-on-surface-variant max-w-md mx-auto">
            Maaf, tidak ada kandidat pekerja yang sesuai dengan kriteria filter saat ini. Coba sesuaikan kata kunci pencarian Anda.
          </p>
          <button
            onClick={resetFilters}
            className="px-6 py-2.5 rounded-xl bg-[#0B4F42] text-white text-xs font-semibold hover:bg-[#00372d] transition-colors mt-2"
          >
            Tampilkan Semua Kandidat
          </button>
        </div>
      )}
    </div>
  );
}
