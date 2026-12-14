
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

const BOOK_URL =
  "/documents/the-man-who-built-his-own-mountain.pdf";

const themes = [
  "Self-Discipline",
  "Mental Resilience",
  "Stoic Philosophy",
  "Consistency",
  "Intentional Living",
  "Personal Growth",
  "Inner Transformation",
];

export default function Publications() {
  return (
    <section
      id="publications"
      className="relative py-24 px-6 bg-[#050810]
      scroll-mt-20 border-t border-slate-800/50"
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
          <p className="font-mono text-sm tracking-widest
            text-cyan-400 mb-4">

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

          <div className="w-20 h-1 mt-6 rounded-full
            bg-gradient-to-r from-cyan-400 to-violet-500"
          />

          <p className="text-slate-400 mt-6 text-lg
            max-w-2xl leading-relaxed">

            Exploring ideas, discipline and personal
            transformation beyond technology.

          </p>
        </motion.div>


        {/* BOOK CARD */}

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
            gap-10 items-center">


            {/* CLICKABLE ORIGINAL BOOK COVER */}

            <div className="flex justify-center">

              <a
                href={BOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Read The Man Who Built His Own Mountain"
                className="relative block w-full
                max-w-[300px] rounded-lg
                focus-visible:outline-2
                focus-visible:outline-cyan-400"
              >

                <div className="absolute -inset-2
                  bg-gradient-to-br
                  from-cyan-500/20 to-violet-500/20
                  blur-2xl rounded-xl"
                />

                <motion.img
                  src="/images/book-cover.webp"
                  alt="The Man Who Built His Own Mountain by Shivansh Singh"
                  loading="lazy"
                  whileHover={{ scale: 1.03 }}
                  transition={{ duration: 0.3 }}
                  className="relative w-full h-auto
                  rounded-lg border border-slate-700
                  shadow-2xl cursor-pointer"
                />

              </a>

            </div>


            {/* BOOK INFORMATION */}

            <div>

              {/* AVAILABILITY STATUS */}

              <div className="flex flex-wrap
                items-center gap-3 mb-5">

                <span className="inline-flex
                  items-center gap-2 px-4 py-2
                  rounded-full bg-emerald-500/10
                  border border-emerald-500/20
                  text-emerald-400 text-xs font-medium">

                  <span className="w-2 h-2
                    rounded-full bg-emerald-400"
                  />

                  Free to Read

                </span>

                <span className="text-slate-400
                  text-xs font-mono">

                  PUBLICLY AVAILABLE

                </span>

              </div>


              {/* BOOK CATEGORY */}

              <p className="text-cyan-400 font-mono
                text-xs tracking-widest mb-3">

                INDEPENDENT AUTHORSHIP

              </p>


              {/* TITLE */}

              <h3 className="text-3xl md:text-4xl
                font-bold text-white leading-tight">

                The Man Who Built His Own Mountain

              </h3>


              {/* SUBTITLE */}

              <p className="text-slate-400 italic
                mt-3 leading-relaxed">

                A Guide to Discipline, Vision,
                and the Inner Work That Actually Lasts

              </p>


              {/* AUTHOR */}

              <div className="flex items-center
                gap-2 text-violet-400 mt-4">

                <PenLine size={16} />

                <span>By Shivansh Singh</span>

              </div>


              {/* DESCRIPTION */}

              <p className="text-slate-400
                leading-relaxed mt-6">

                A 15-chapter personal development book
                exploring self-discipline, mental
                resilience, intentional living,
                consistency, Stoic philosophy
                and inner transformation.

              </p>

              <p className="text-slate-400
                leading-relaxed mt-3">

                Drawing from personal experiences,
                books and insights from high performers,
                it presents a practical framework
                for overcoming limitations,
                developing lasting habits and
                pursuing excellence beyond
                temporary motivation.

              </p>


              {/* BOOK STATISTICS */}

              <div className="grid grid-cols-2
                sm:grid-cols-4 gap-3 my-7">

                {[
                  {
                    icon: Layers,
                    value: "15",
                    label: "Chapters",
                  },
                  {
                    icon: FileText,
                    value: "55",
                    label: "Pages",
                  },
                  {
                    icon: BookOpen,
                    value: "Non-fiction",
                    label: "Genre",
                  },
                  {
                    icon: Globe,
                    value: "Free",
                    label: "Access",
                  },
                ].map(({ icon: Icon, value, label }) => (

                  <div
                    key={label}
                    className="rounded-xl bg-[#080D18]
                    border border-slate-800
                    p-4 text-center"
                  >

                    <Icon
                      size={20}
                      className="text-cyan-400
                      mx-auto mb-2"
                    />

                    <p className="text-white
                      font-bold text-sm md:text-base">

                      {value}

                    </p>

                    <p className="text-slate-500
                      text-xs mt-1">

                      {label}

                    </p>

                  </div>

                ))}

              </div>


              {/* BOOK THEMES */}

              <div className="flex flex-wrap gap-2">

                {themes.map((theme) => (

                  <span
                    key={theme}
                    className="px-3 py-1.5 text-xs
                    text-slate-300 bg-slate-800/60
                    border border-slate-700/60
                    rounded-lg"
                  >

                    {theme}

                  </span>

                ))}

              </div>


              {/* READ AND DOWNLOAD BUTTONS */}

              <div className="flex flex-col
                sm:flex-row flex-wrap gap-4
                mt-8 pt-6 border-t border-slate-800">

                {/* READ BOOK */}

                <a
                  href={BOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center
                  justify-center gap-3 px-7 py-4
                  rounded-xl bg-cyan-400
                  text-[#050810] font-semibold
                  hover:bg-cyan-300
                  hover:shadow-[0_0_25px_#22d3ee40]
                  transition-all duration-300"
                >

                  <BookOpen size={19} />

                  Read Book

                  <ArrowUpRight size={16} />

                </a>


                {/* DOWNLOAD PDF */}

                <a
                  href={BOOK_URL}
                  download="The Man Who Built His Own Mountain - Shivansh Singh.pdf"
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

                </a>

              </div>


              {/* ACCESS INFORMATION */}

              <div className="flex items-center
                gap-2 mt-5 text-slate-500 text-xs">

                <Globe
                  size={15}
                  className="text-emerald-400 shrink-0"
                />

                Available to everyone.
                No payment or registration required.

              </div>

            </div>

          </div>

        </motion.article>

      </div>

    </section>
  );
}
