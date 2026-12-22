import DocumentButton from "../components/DocumentButton";

import { motion } from "motion/react";
import {
  BookOpen,
  FileText,
  Layers,
  PenLine,
  Download,
  ArrowUpRight,
  Globe,
} from "lucide-react";

import usePublicPortfolio from "../hooks/usePublicPortfolio";
import PublicSectionState from "../components/PublicSectionState";
import { getSafeUrl } from "../utils/cmsValidation";

function formatPublicationDate(value) {
  if (!value) return "";

  const date = new Date(`${value}T00:00:00Z`);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function PublicationCard({ publication }) {
  const coverUrl = getSafeUrl(
    publication.cover_image_url,
    { allowLocal: true }
  );

  const pdfUrl = getSafeUrl(
    publication.pdf_url,
    { allowLocal: true }
  );

  const canRead =
    publication.is_free === true && Boolean(publication.pdf_storage_path || pdfUrl);

  const canDownload =
    canRead && publication.allow_download === true;

  const publicationDate = formatPublicationDate(
    publication.publication_date
  );

  const description = Array.isArray(
    publication.description
  )
    ? publication.description.filter(Boolean)
    : [];

  const themes = Array.isArray(publication.themes)
    ? [...new Set(publication.themes)].filter(Boolean)
    : [];

const downloadFilename = Array.from(
  publication.download_filename ||
  `${publication.title}.pdf`
)
  .filter((char) => char.charCodeAt(0) >= 32)
  .join("")
  .replace(/[\\/:*?"<>|]/g, "_");

  const metadata = [
    {
      icon: Layers,
      label: "Chapters",
      value: publication.chapters,
    },
    {
      icon: FileText,
      label: "Pages",
      value: publication.pages,
    },
    {
      icon: BookOpen,
      label: "Genre",
      value: publication.genre,
    },
    {
      icon: PenLine,
      label: "Published",
      value: publicationDate,
    },
  ].filter(
    (item) =>
      item.value !== null &&
      item.value !== undefined &&
      item.value !== ""
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="group relative overflow-hidden
      rounded-3xl border border-slate-800
      bg-[#0D1424] p-6 md:p-10
      hover:border-cyan-500/30
      transition-all duration-500"
    >

      <div className="grid grid-cols-1
        md:grid-cols-[300px_1fr]
        gap-10 lg:gap-14 items-start">

        {/* PUBLICATION COVER */}

        <div className="relative max-w-[300px]
          w-full mx-auto">

          <div className="absolute -inset-3
            rounded-2xl bg-cyan-400/10
            blur-2xl pointer-events-none"
          />

          {coverUrl ? (

            <img
              src={coverUrl}
              alt={`${publication.title} cover`}
              loading="lazy"
              className="relative w-full
              rounded-xl object-contain
              shadow-2xl border border-slate-700
              group-hover:scale-[1.02]
              transition-transform duration-500"
            />

          ) : (

            <div className="relative aspect-[2/3]
              rounded-xl bg-slate-900
              border border-slate-700
              flex flex-col items-center
              justify-center gap-5 p-6 text-center">

              <BookOpen
                size={60}
                className="text-cyan-400"
              />

              <p className="text-white font-semibold">
                {publication.title}
              </p>

              <p className="text-slate-400 text-sm">
                {publication.author}
              </p>

            </div>

          )}

        </div>

        {/* PUBLICATION INFORMATION */}

        <div>

          {/* PUBLICATION LABELS */}

          <div className="flex flex-wrap gap-3 mb-5">

            {publication.publication_type && (
              <span className="px-3 py-1.5
                rounded-full text-xs font-mono
                text-cyan-400 bg-cyan-400/10
                border border-cyan-400/20">

                {publication.publication_type}

              </span>
            )}

            {publication.category && (
              <span className="px-3 py-1.5
                rounded-full text-xs font-mono
                text-violet-400 bg-violet-400/10
                border border-violet-400/20">

                {publication.category}

              </span>
            )}

            {publication.is_free && (
              <span className="px-3 py-1.5
                rounded-full text-xs font-mono
                text-emerald-400 bg-emerald-400/10
                border border-emerald-400/20">

                Free Access

              </span>
            )}

          </div>

          {/* TITLE */}

          <h3 className="text-3xl lg:text-4xl
            font-bold text-white leading-tight">

            {publication.title}

          </h3>

          {/* SUBTITLE */}

          {publication.subtitle && (
            <p className="text-cyan-400
              text-lg mt-4 leading-relaxed">

              {publication.subtitle}

            </p>
          )}

          {/* AUTHOR */}

          <p className="flex items-center gap-2
            text-slate-400 text-sm mt-5">

            <PenLine size={16} aria-hidden="true" />

            Written by{" "}

            <span className="text-white font-medium">
              {publication.author}
            </span>

          </p>

          {/* PUBLICATION METADATA */}

          {metadata.length > 0 && (
            <div className="grid grid-cols-2
              xl:grid-cols-4 gap-3 mt-8">

              {metadata.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="rounded-xl p-4
                    bg-slate-900/60
                    border border-slate-800"
                  >

                    <Icon
                      size={19}
                      className="text-cyan-400 mb-3"
                      aria-hidden="true"
                    />

                    <p className="text-white
                      font-semibold text-sm">

                      {item.value}

                    </p>

                    <p className="text-slate-500
                      text-xs mt-1">

                      {item.label}

                    </p>

                  </div>
                );
              })}

            </div>
          )}

          {/* DESCRIPTION */}

          {description.length > 0 && (
            <div className="space-y-4 mt-8">

              {description.map((paragraph, index) => (

                <p
                  key={index}
                  className="text-slate-400
                  leading-relaxed whitespace-pre-line"
                >

                  {paragraph}

                </p>

              ))}

            </div>
          )}

          {/* PUBLICATION THEMES */}

          {themes.length > 0 && (
            <div className="mt-8">

              <h4 className="text-white
                font-semibold mb-4">

                Key Themes

              </h4>

              <div className="flex flex-wrap gap-2">

                {themes.map((theme) => (

                  <span
                    key={theme}
                    className="px-3 py-2 rounded-lg
                    bg-slate-800/60
                    border border-slate-700
                    text-slate-300 text-xs
                    hover:text-cyan-400
                    hover:border-cyan-400/40
                    transition-colors"
                  >

                    {theme}

                  </span>

                ))}

              </div>

            </div>
          )}

          {/* READING AND DOWNLOAD ACTIONS */}

          {canRead && (
            <div className="flex flex-wrap
              gap-4 mt-9">

              <DocumentButton document={publication} documentType="book"
                className="inline-flex items-center
                justify-center gap-3 px-7 py-4
                rounded-xl bg-cyan-400
                text-black font-semibold
                hover:bg-cyan-300
                hover:shadow-[0_0_25px_#22d3ee30]
                transition-all duration-300"
              >

                <BookOpen size={19} />

                Read {publication.publication_type || "Publication"}

                <ArrowUpRight size={16} />

              </DocumentButton>

              {canDownload && (
                <DocumentButton document={publication} documentType="book"
                  download={downloadFilename}
                  className="inline-flex items-center
                  justify-center gap-3 px-7 py-4
                  rounded-xl border border-cyan-400/40
                  text-cyan-400 font-semibold
                  hover:bg-cyan-400/10
                  hover:border-cyan-400
                  transition-all duration-300"
                >

                  <Download size={19} />

                  Download PDF

                </DocumentButton>
              )}

            </div>
          )}

          {/* ACCESS INFORMATION */}

          <div className="flex items-center
            gap-2 mt-5 text-slate-500 text-xs">

            <Globe
              size={15}
              className="text-emerald-400 shrink-0"
              aria-hidden="true"
            />

            {!publication.is_free
              ? "Public reading access is not enabled."
              : !(publication.pdf_storage_path || pdfUrl)
                ? "Reading link is not currently available."
                : canDownload
                  ? "Available to everyone. No payment or registration required."
                  : "Free online reading. Direct download option is disabled."}

          </div>

        </div>

      </div>

    </motion.article>
  );
}

export default function Publications() {
  const {
    data,
    loading,
    errors,
    error,
    refresh,
  } = usePublicPortfolio();

  const publications = data.publications ?? [];

  const sectionError =
    errors.publications ?? error;

  if (
    loading ||
    sectionError ||
    publications.length === 0
  ) {
    return (
      <PublicSectionState
        id="publications"
        title="Books & Publications"
        loading={loading}
        error={sectionError}
        onRetry={refresh}
        emptyMessage="No published books or publications are available."
      />
    );
  }

  return (
    <section
      id="publications"
      className="relative py-24 px-6
      bg-[#050810] scroll-mt-20
      border-t border-slate-800/50"
    >

      <div className="max-w-7xl mx-auto">

        {/* SECTION HEADING */}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-14"
        >

          <p className="font-mono text-sm
            tracking-widest text-cyan-400 mb-4">

            06 / BOOK & PUBLICATIONS

          </p>

          <h2 className="text-4xl md:text-5xl
            font-bold text-white">

            Beyond{" "}

            <span className="bg-gradient-to-r
              from-cyan-400 to-violet-500
              bg-clip-text text-transparent">

              Code.

            </span>

          </h2>

          <div className="w-20 h-1 mt-6
            rounded-full bg-gradient-to-r
            from-cyan-400 to-violet-500"
          />

          <p className="text-slate-400 mt-6
            text-lg max-w-2xl leading-relaxed">

            Exploring ideas, discipline and personal
            transformation beyond technology.

          </p>

        </motion.div>

        {/* DYNAMIC PUBLICATIONS */}

        <div className="space-y-10">

          {publications.map((publication) => (

            <PublicationCard
              key={publication.id}
              publication={publication}
            />

          ))}

        </div>

      </div>

    </section>
  );
}
