import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import {
  MapPin,
  Phone,
  CheckCircle2,
  ArrowLeft,
  Languages,
  Utensils,
  Check,
  Bike,
  Dog,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import JsonLd from "@/components/seo/JsonLd";
import { generateProfileSchema, generateBreadcrumbSchema } from "@/lib/seo/schemaGenerator";
import { SITE_CONFIG, FALLBACK_WORKER_IMAGE, normalizeWhatsAppNumber, resolveAbsoluteUrl } from "@/lib/siteConfig";
import { getPekerjaBySlug, getPekerjaStaticParams, toKategoriSlug } from "@/lib/pekerja";
import { buildPageTitle, buildMetaDescription, resolveRenderedTitle } from "@/lib/seo/metadata";

import PekerjaProfilePhoto from "@/components/PekerjaApp/PekerjaProfilePhoto";

export const revalidate = 3600;

export async function generateStaticParams() {
  return getPekerjaStaticParams();
}

interface PageProps {
  params: Promise<{ kategori: string; slug: string }>;
}

const KATEGORI_SHORT: Record<string, string> = {
  "asisten rumah tangga": "ART",
  "baby sitter": "Baby Sitter",
  "perawat lansia": "Perawat Lansia",
};

function shortenCategory(kat?: string): string {
  const clean = (kat || "PRT").trim();
  return KATEGORI_SHORT[clean.toLowerCase()] || clean;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const pekerja = await getPekerjaBySlug(slug);

  if (!pekerja) {
    return {
      title: buildPageTitle("Profil Pekerja Tidak Ditemukan"),
      robots: { index: false, follow: false },
    };
  }

  const canonicalCategory = toKategoriSlug(pekerja.kategori);
  const rawTitle = `${pekerja.nama} — ${shortenCategory(pekerja.kategori)} (${pekerja.pengalaman || 0} Thn)`;
  const title = buildPageTitle(rawTitle);
  const ogTitle = resolveRenderedTitle(rawTitle);
  const description = buildMetaDescription(
    pekerja.deskripsi,
    `Profil ${pekerja.nama}, ${pekerja.kategori} berpengalaman ${pekerja.pengalaman || 0} tahun asal ${pekerja.lokasi || "Jawa"}. Terverifikasi KTP & cek medis Disnaker.`
  );
  const ogImage = resolveAbsoluteUrl(pekerja.fotoUrl || pekerja.foto_url, FALLBACK_WORKER_IMAGE);
  const canonicalUrl = `${SITE_CONFIG.url}/pekerja/${canonicalCategory}/${pekerja.slug}`;

  return {
    title,
    description,
    keywords: [
      pekerja.nama,
      pekerja.kategori,
      `jasa ${pekerja.kategori}`,
      `penyalur ${pekerja.kategori} resmi`,
      pekerja.lokasi ? `pekerja asal ${pekerja.lokasi}` : "pekerja terverifikasi",
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: ogTitle,
      description,
      url: canonicalUrl,
      siteName: SITE_CONFIG.name,
      locale: "id_ID",
      type: "profile",
      images: [{ url: ogImage, alt: ogTitle }],
    },
  };
}

export default async function PekerjaDetailPage(props: PageProps) {
  const { kategori, slug } = await props.params;
  const pekerja = await getPekerjaBySlug(slug);

  if (!pekerja) {
    notFound();
  }

  const canonicalCategory = toKategoriSlug(pekerja.kategori);
  if (kategori !== canonicalCategory) {
    permanentRedirect(`/pekerja/${canonicalCategory}/${pekerja.slug}`);
  }

  const waNumber = normalizeWhatsAppNumber(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || SITE_CONFIG.whatsappPrimary);
  const displayFoto = pekerja.fotoUrl || pekerja.foto_url || FALLBACK_WORKER_IMAGE;

  const profileSchema = generateProfileSchema({
    nama: pekerja.nama,
    kategori: pekerja.kategori,
    slug: pekerja.slug,
    pengalaman: pekerja.pengalaman,
    lokasi: pekerja.lokasi,
    fotoUrl: displayFoto,
    gaji: pekerja.gaji,
    deskripsi: pekerja.deskripsi,
    status: pekerja.status,
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Beranda", url: "/" },
    { name: "Pekerja", url: "/pekerja" },
    { name: pekerja.kategori, url: `/pekerja?kategori=${encodeURIComponent(pekerja.kategori)}` },
    { name: pekerja.nama, url: `/pekerja/${kategori}/${pekerja.slug}` },
  ]);

  const waMessage = encodeURIComponent(
    `Halo Admin ${SITE_CONFIG.name}, saya berminat untuk konsultasi / wawancara kandidat:\n\n` +
      `- Nama: ${pekerja.nama}\n` +
      `- Kategori: ${pekerja.kategori}\n` +
      `- ID Pekerja: #${pekerja.id}\n\n` +
      `Mohon info ketersediaan dan proses selanjutnya.`
  );

  const skillsList = pekerja.keahlian_khusus
    ? pekerja.keahlian_khusus.split(",").map((s: string) => s.trim()).filter(Boolean)
    : [];

  const bahasaList = Array.isArray(pekerja.bahasa_asing)
    ? pekerja.bahasa_asing.filter(Boolean)
    : typeof pekerja.bahasa_asing === "string"
    ? (pekerja.bahasa_asing as string).split(",").map((b) => b.trim()).filter(Boolean)
    : [];

  const serviceGuideByCategory: Record<
    string,
    { title: string; summary: string; duties: string[] }
  > = {
    art: {
      title: "Asisten Rumah Tangga (ART)",
      summary: `${pekerja.nama} siap membantu pengelolaan kebersihan dan operasional harian rumah tangga dengan standar etika kerja LPK ${SITE_CONFIG.name}.`,
      duties: [
        "Menjaga kebersihan menyeluruh area hunian, kamar tidur, dapur, dan kamar mandi.",
        "Menangani pencucian pakaian harian, penyetrikaan rapi, dan penataan lemari keluarga.",
        "Menyiapkan menu masakan rumahan higienis sesuai selera dan jadwal keluarga.",
        "Berbelanja bahan kebutuhan pokok harian secara jujur dan tertib pencatatan.",
      ],
    },
    "baby-sitter": {
      title: "Baby Sitter & Pengasuh Anak",
      summary: `${pekerja.nama} mendampingi tumbuh kembang buah hati dengan perhatian penuh, protokol higienitas ketat, dan ketelatenan sesuai pelatihan ${SITE_CONFIG.name}.`,
      duties: [
        "Memandikan bayi/anak, mengganti popok, serta merawat kebersihan kulit dan pakaian anak.",
        "Mensterilkan botol susu, perlengkapan makan, dan menyiapkan MPASI bergizi.",
        "Mengatur rutinitas tidur siang/malam dan jadwal makan anak secara terstruktur.",
        "Melakukan stimulasi sensorik, motorik, serta pengawasan bermain aktif yang aman.",
      ],
    },
    "perawat-lansia": {
      title: "Perawat & Pendamping Lansia",
      summary: `${pekerja.nama} hadir mendampingi orang tua/lansia dengan kesabaran, ketelitian jadwal perawatan harian, serta penghormatan penuh terhadap kenyamanan keluarga.`,
      duties: [
        "Membantu kebutuhan kebersihan diri, mandi aman, dan kerapian pakaian lansia.",
        "Mendampingi mobilitas harian (berjalan, kursi roda) untuk mengurangi risiko jatuh.",
        "Mengingatkan jadwal makan bernutrisi serta waktu minum obat sesuai resep dokter.",
        "Menjadi teman bicara yang penuh empati serta memantau kondisi harian lansia untuk keluarga.",
      ],
    },
  };

  const activeGuide =
    serviceGuideByCategory[canonicalCategory] || serviceGuideByCategory.art;

  return (
    <div className="min-h-screen bg-[#FAFAF7] font-sans pb-20 pt-28">
      <JsonLd schema={[profileSchema, breadcrumbSchema]} />

      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb Back */}
        <Link
          href="/pekerja"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B4F42] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Katalog Pekerja</span>
        </Link>

        {/* Profile Card Main */}
        <div className="bg-white rounded-3xl border border-[#D5E8D0] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 md:p-10">
          {/* Left Column: Foto & Status */}
          <div className="lg:col-span-5 flex flex-col items-center space-y-6">
            <PekerjaProfilePhoto
              src={displayFoto}
              nama={pekerja.nama}
              kategori={pekerja.kategori}
            />

            {/* Quick Verification Chips */}
            <div className="w-full bg-[#EBF4E7] p-4 rounded-2xl border border-[#D5E8D0] space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1F5312] block mb-1">
                Status Verifikasi Legalitas
              </span>
              <div className="flex flex-wrap gap-2 text-xs text-[#1F5312] font-medium">
                <span className="flex items-center gap-1.5 bg-white px-3 py-1 rounded-lg border border-[#D5E8D0]">
                  <CheckCircle2 className="w-4 h-4 text-[#1F5312]" aria-hidden="true" />
                  KTP &amp; Identitas Valid
                </span>
                <span className="flex items-center gap-1.5 bg-white px-3 py-1 rounded-lg border border-[#D5E8D0]">
                  <CheckCircle2 className="w-4 h-4 text-[#1F5312]" aria-hidden="true" />
                  Cek Bebas Catatan Kriminal
                </span>
                <span className="flex items-center gap-1.5 bg-white px-3 py-1 rounded-lg border border-[#D5E8D0]">
                  <CheckCircle2 className="w-4 h-4 text-[#1F5312]" aria-hidden="true" />
                  Hasil Tes Kesehatan Bebas Penyakit
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Information */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
            <div className="space-y-6">
              <div className="border-b border-outline-variant/20 pb-6">
                <div className="flex items-center justify-between gap-4 mb-2">
                  <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#14201D]">
                    {pekerja.nama}
                  </h1>
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#EBF4E7] text-[#1F5312] border border-[#D5E8D0]">
                    {pekerja.status}
                  </span>
                </div>

                <p className="text-sm font-semibold text-[#0B4F42] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#0B4F42]" aria-hidden="true" />
                  <span>Domisili Pekerja (Kota Asal): {pekerja.lokasi || "-"}</span>
                </p>
              </div>

              <h2 className="font-serif text-xl font-bold text-[#14201D] border-l-4 border-[#0B4F42] pl-3">
                Ringkasan Biodata &amp; Kualifikasi Kandidat
              </h2>

              {/* Grid Specifications */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="bg-surface-container-low p-3.5 rounded-xl border border-outline-variant/30">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#404945] block">
                    Pengalaman
                  </span>
                  <span className="font-serif text-lg font-bold text-[#14201D]">
                    {pekerja.pengalaman} Tahun
                  </span>
                </div>

                <div className="bg-surface-container-low p-3.5 rounded-xl border border-outline-variant/30">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#404945] block">
                    Usia
                  </span>
                  <span className="font-serif text-lg font-bold text-[#14201D]">
                    {pekerja.umur || "-"} Tahun
                  </span>
                </div>

                <div className="bg-surface-container-low p-3.5 rounded-xl border border-outline-variant/30">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#404945] block">
                    Agama
                  </span>
                  <span className="font-serif text-lg font-bold text-[#14201D]">
                    {pekerja.agama || "Islam"}
                  </span>
                </div>

                <div className="bg-surface-container-low p-3.5 rounded-xl border border-outline-variant/30">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#404945] block">
                    Suku
                  </span>
                  <span className="font-serif text-lg font-bold text-[#14201D]">
                    {pekerja.suku || "-"}
                  </span>
                </div>

                <div className="bg-surface-container-low p-3.5 rounded-xl border border-outline-variant/30">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#404945] block">
                    Status Nikah
                  </span>
                  <span className="font-serif text-lg font-bold text-[#14201D]">
                    {pekerja.status_perkawinan || "Lajang"}
                  </span>
                </div>

                <div className="bg-surface-container-low p-3.5 rounded-xl border border-outline-variant/30">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#404945] block">
                    Pendidikan
                  </span>
                  <span className="font-serif text-lg font-bold text-[#14201D]">
                    {pekerja.pendidikan_terakhir || "SMP"}
                  </span>
                </div>
              </div>

              {/* All Keahlian & Spesialisasi */}
              {skillsList.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-serif text-lg font-bold text-[#14201D] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#0B4F42]" />
                    <span>Daftar Keahlian & Spesialisasi Pekerja</span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {skillsList.map((skill: string) => (
                      <span
                        key={skill}
                        className="px-3.5 py-1.5 bg-[#EBF4E7] text-[#3E7B28] text-xs font-semibold rounded-lg border border-[#D5E8D0] flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5 text-[#3E7B28]" />
                        <span>{skill}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Specific Qualification Checkboxes Status */}
              <div className="space-y-2 pt-2">
                <h3 className="font-serif text-base font-bold text-[#14201D]">
                  Kualifikasi Tambahan:
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  {/* Motor */}
                  <div className={`p-3 rounded-xl border flex items-center gap-2 font-semibold ${
                    pekerja.bisa_bawa_motor
                      ? "bg-[#EBF4E7] border-[#D5E8D0] text-[#3E7B28]"
                      : "bg-slate-50 border-slate-200 text-slate-600"
                  }`}>
                    <Bike className="w-4 h-4 shrink-0" />
                    <span>{pekerja.bisa_bawa_motor ? "Bisa mengendarai motor" : "Tidak bisa mengendarai motor"}</span>
                  </div>

                  {/* Takut Anjing */}
                  <div className={`p-3 rounded-xl border flex items-center gap-2 font-semibold ${
                    pekerja.takut_anjing
                      ? "bg-amber-50 border-amber-200 text-amber-900"
                      : "bg-[#EBF4E7] border-[#D5E8D0] text-[#3E7B28]"
                  }`}>
                    <Dog className="w-4 h-4 shrink-0" />
                    <span>{pekerja.takut_anjing ? "Takut anjing" : "Tidak takut anjing"}</span>
                  </div>

                  {/* Masak Babi */}
                  <div className={`p-3 rounded-xl border flex items-center gap-2 font-semibold ${
                    pekerja.bisa_masak_babi
                      ? "bg-[#EBF4E7] border-[#D5E8D0] text-[#3E7B28]"
                      : "bg-slate-50 border-slate-200 text-slate-600"
                  }`}>
                    <Utensils className="w-4 h-4 shrink-0" />
                    <span>{pekerja.bisa_masak_babi ? "Bisa memasak babi" : "Tidak bisa memasak babi"}</span>
                  </div>
                </div>
              </div>

              {/* Kemampuan Bahasa Asing (Conditional) */}
              {bahasaList.length > 0 && (
                <div className="space-y-2 pt-2">
                  <h3 className="font-serif text-base font-bold text-[#14201D] flex items-center gap-2">
                    <Languages className="w-4 h-4 text-[#0B4F42]" />
                    <span>Kemampuan Bahasa Asing</span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {bahasaList.map((lang: string) => (
                      <span
                        key={lang}
                        className="px-3 py-1 bg-white text-[#0B4F42] text-xs font-semibold rounded-lg border border-[#D5E8D0]"
                      >
                        🗣️ {lang}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Masakan Khusus (Conditional) */}
              {pekerja.masakan_khusus && (
                <div className="space-y-2 pt-2">
                  <h3 className="font-serif text-base font-bold text-[#14201D] flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-[#0B4F42]" />
                    <span>Spesialisasi Masakan Khusus</span>
                  </h3>
                  <div className="bg-[#EBF4E7] p-3.5 rounded-xl border border-[#D5E8D0] text-xs font-semibold text-[#0B4F42]">
                    🍳 {pekerja.masakan_khusus}
                  </div>
                </div>
              )}

              {/* Description */}
              {pekerja.deskripsi && (
                <div className="space-y-2 pt-2">
                  <h3 className="font-serif text-lg font-bold text-[#14201D]">
                    Catatan Deskripsi Profil
                  </h3>
                  <p className="text-sm text-on-surface-variant leading-relaxed bg-surface-container-low p-4 rounded-xl border border-outline-variant/20">
                    {pekerja.deskripsi}
                  </p>
                </div>
              )}
            </div>

            {/* Action CTA */}
            <div className="pt-6 border-t border-outline-variant/20 flex flex-col sm:flex-row items-center justify-between gap-4 bg-surface-container-low/50 p-6 rounded-2xl border border-outline-variant/20">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#404945] block">
                  Ekspektasi Gaji Bulanan
                </span>
                <span className="font-sans text-2xl font-bold text-[#0B4F42]">
                  {pekerja.gaji ? `Rp ${Number(pekerja.gaji).toLocaleString("id-ID")}` : "Sesuai Kesepakatan"}
                </span>
              </div>

              <Button
                href={`https://wa.me/${waNumber}?text=${waMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                variant="compassionate"
                size="lg"
                className="w-full sm:w-auto gap-2 text-base px-8 py-3.5 shadow-md"
              >
                <Phone className="w-5 h-5" aria-hidden="true" />
                <span>Sewa / Wawancara Kandidat via WA</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Standard Work Scope & Placement Assurance */}
        <section className="bg-white rounded-3xl border border-[#D5E8D0] shadow-sm p-6 md:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#14201D]">
              Cakupan Tugas Standar {activeGuide.title}
            </h2>
            <p className="text-sm text-[#404945] leading-relaxed">
              {activeGuide.summary}
            </p>
            <ul className="space-y-2.5 text-sm text-[#14201D]">
              {activeGuide.duties.map((duty) => (
                <li key={duty} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1F5312] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{duty}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 bg-[#FAFAF7] p-6 rounded-2xl border border-[#D5E8D0]">
            <h2 className="font-serif text-2xl font-bold text-[#14201D]">
              Standar Penyaluran &amp; Garansi Resmi {SITE_CONFIG.name}
            </h2>
            <p className="text-sm text-[#404945] leading-relaxed">
              Setiap penempatan melalui {SITE_CONFIG.name} dilaksanakan dengan perjanjian kerja tertulis bermaterai yang melindungi hak dan kenyamanan majikan maupun tenaga kerja.
            </p>
            <div className="space-y-3 text-sm text-[#14201D]">
              <div>
                <h3 className="font-semibold text-[#0B4F42]">1. Wawancara Langsung Sebelum Penempatan</h3>
                <p className="text-xs text-[#404945] mt-0.5 leading-relaxed">
                  Calon pengguna jasa berhak mewawancarai {pekerja.nama} melalui Video Call WhatsApp atau tatap muka di kantor Lebak Bulus, Jakarta Selatan sebelum kesepakatan kerja dibuat.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#0B4F42]">2. Validasi Berkas &amp; Pemeriksaan Kesehatan</h3>
                <p className="text-xs text-[#404945] mt-0.5 leading-relaxed">
                  Seluruh kandidat telah menjalani pencocokan e-KTP/Kartu Keluarga, klarifikasi alamat asal, serta pemeriksaan kesehatan bebas penyakit menular.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#0B4F42]">3. Jaminan Penggantian Hingga 3x Selama Masa Garansi</h3>
                <p className="text-xs text-[#404945] mt-0.5 leading-relaxed">
                  Apabila dalam periode garansi kontrak terjadi ketidakcocokan kinerja atau karakter, tim kami membantu mencarikan kandidat pengganti tanpa biaya administrasi penempatan ulang.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
