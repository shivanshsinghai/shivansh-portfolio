
import usePublicPortfolio from "../hooks/usePublicPortfolio";
import PublicSectionState from "../components/PublicSectionState";

function formatMonthYear(value) {
  if (!value) return "";

  const date = new Date(`${value}T00:00:00Z`);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function RecordState({ error, onRetry, emptyMessage }) {
  return (
    <div
      role={error ? "alert" : "status"}
      className="p-6 rounded-xl
      border border-slate-800
      bg-[#0D1424] text-slate-400"
    >
      <p>{error || emptyMessage}</p>

      {error && typeof onRetry === "function" && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 px-4 py-2 rounded-lg
          border border-cyan-400/30
          text-cyan-400 hover:bg-cyan-400/10
          transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

function Education() {
  const {
    data,
    loading,
    errors,
    error,
    refresh,
  } = usePublicPortfolio();

  const education = data.education ?? [];
  const training = data.training ?? [];

  const educationError = errors.education ?? error;
  const trainingError = errors.training ?? error;

  if (loading) {
    return (
      <PublicSectionState
        id="education"
        title="Education & Training"
        loading={true}
      />
    );
  }

  return (
    <section
      id="education"
      className="relative py-24 scroll-mt-20
      overflow-hidden border-t border-slate-800/50"
    >

      {/* BACKGROUND GLOW */}

      <div className="absolute top-1/4 right-0
        w-96 h-96 bg-violet-600/5 rounded-full
        blur-[120px] pointer-events-none"
      />

      <div className="relative max-w-7xl
        mx-auto px-6 lg:px-8">

        {/* SECTION HEADING */}

        <div className="mb-14">

          <p className="text-cyan-400 font-mono
            text-sm tracking-widest mb-4">

            04 / EDUCATION & TRAINING

          </p>

          <h2 className="text-4xl md:text-5xl
            font-bold text-white">

            My Learning{" "}

            <span className="bg-gradient-to-r
              from-cyan-400 to-violet-500
              bg-clip-text text-transparent">

              Journey.

            </span>

          </h2>

          <div className="w-20 h-1 mt-6
            rounded-full bg-gradient-to-r
            from-cyan-400 to-violet-500"
          />

          <p className="text-slate-400 text-lg
            max-w-2xl mt-6 leading-relaxed">

            Academic foundations and professional
            training shaping my journey in
            Data Science and Artificial Intelligence.

          </p>

        </div>

        {/* TWO COLUMN LAYOUT */}

        <div className="grid lg:grid-cols-2
          gap-12 lg:gap-16">

          {/* ACADEMIC EDUCATION */}

          <div>

            <div className="flex items-center
              gap-4 mb-8">

              <div className="w-12 h-12
                rounded-xl bg-cyan-400/10
                flex items-center justify-center
                text-2xl">

                <span aria-hidden="true">🎓</span>

              </div>

              <h3 className="text-2xl
                font-semibold text-white">

                Academic Education

              </h3>

            </div>

            <div className="space-y-6">

              {educationError || education.length === 0 ? (

                <RecordState
                  error={educationError}
                  onRetry={refresh}
                  emptyMessage="No published education records are available."
                />

              ) : (

                education.map((item) => (

                  <article
                    key={item.id}
                    className="relative p-7
                    rounded-2xl bg-[#0D1424]
                    border border-slate-800
                    hover:border-cyan-400/40
                    hover:-translate-y-1
                    transition-all duration-300"
                  >

                    {/* GRADUATION YEAR */}

                    <span className="inline-flex
                      px-3 py-1 rounded-full
                      bg-cyan-400/10 text-cyan-400
                      text-xs font-mono
                      border border-cyan-400/20">

                      {item.graduation_year}

                    </span>

                    {/* DEGREE */}

                    <h4 className="text-xl
                      font-semibold text-white mt-4">

                      {item.degree}

                    </h4>

                    {/* INSTITUTION */}

                    <p className="text-cyan-400
                      font-medium mt-3">

                      {item.institution}

                    </p>

                    {/* LOCATION */}

                    {item.location && (
                      <p className="text-slate-400
                        text-sm mt-2">

                        {item.location}

                      </p>
                    )}

                  </article>

                ))

              )}

            </div>

          </div>

          {/* PROFESSIONAL TRAINING */}

          <div>

            <div className="flex items-center
              gap-4 mb-8">

              <div className="w-12 h-12
                rounded-xl bg-violet-400/10
                flex items-center justify-center
                text-2xl">

                <span aria-hidden="true">💻</span>

              </div>

              <h3 className="text-2xl
                font-semibold text-white">

                Professional Training

              </h3>

            </div>

            <div className="space-y-6">

              {trainingError || training.length === 0 ? (

                <RecordState
                  error={trainingError}
                  onRetry={refresh}
                  emptyMessage="No published training records are available."
                />

              ) : (

                training.map((item) => (

                  <article
                    key={item.id}
                    className="relative p-7
                    rounded-2xl bg-[#0D1424]
                    border border-slate-800
                    hover:border-violet-400/40
                    hover:-translate-y-1
                    transition-all duration-300"
                  >

                    {/* DURATION AND STATUS */}

                    <div className="flex flex-wrap
                      items-center justify-between
                      gap-3">

                      <span className="text-violet-400
                        text-xs font-mono">

                        {formatMonthYear(item.start_date)}
                        {" — "}
                        {item.is_ongoing
                          ? "Present"
                          : formatMonthYear(item.end_date)}

                      </span>

                      <span className={`inline-flex
                        items-center gap-2 px-3 py-1
                        rounded-full text-xs font-mono
                        border ${
                          item.is_ongoing
                            ? "bg-emerald-400/10 text-emerald-400 border-emerald-400/20"
                            : "bg-violet-400/10 text-violet-400 border-violet-400/20"
                        }`}>

                        {item.is_ongoing && (
                          <span className="w-2 h-2
                            rounded-full bg-emerald-400
                            motion-safe:animate-pulse"
                          />
                        )}

                        {item.is_ongoing
                          ? "Ongoing"
                          : "Completed"}

                      </span>

                    </div>

                    {/* TRAINING TITLE */}

                    <h4 className="text-xl
                      font-semibold text-white mt-4">

                      {item.title}

                    </h4>

                    {/* INSTITUTION */}

                    <p className="text-violet-400
                      font-medium mt-3">

                      {item.institution}

                    </p>

                    {/* LOCATION */}

                    {item.location && (
                      <p className="text-slate-400
                        text-sm mt-2">

                        {item.location}

                      </p>
                    )}

                    {/* DESCRIPTION */}

                    {item.description && (
                      <div className="mt-5 pt-5
                        border-t border-slate-800">

                        <p className="text-slate-400
                          text-sm leading-relaxed
                          whitespace-pre-line">

                          {item.description}

                        </p>

                      </div>
                    )}

                  </article>

                ))

              )}

            </div>

          </div>

        </div>

        {/* LEARNING PHILOSOPHY BANNER */}

        <div className="mt-16 p-8 md:p-10
          rounded-2xl border border-cyan-400/15
          bg-gradient-to-r
          from-cyan-500/5 to-violet-500/5
          text-center">

          <p className="text-cyan-400
            font-mono text-xs tracking-widest
            mb-4">

            // LEARNING PHILOSOPHY

          </p>

          <h3 className="text-xl md:text-2xl
            font-semibold text-white">

            Learn. Build. Improve. Repeat.

          </h3>

          <p className="text-slate-400 mt-4
            max-w-2xl mx-auto leading-relaxed">

            Combining academic knowledge with
            hands-on projects and continuous
            learning to develop practical
            expertise in Data Science and
            Artificial Intelligence.

          </p>

        </div>

      </div>

    </section>
  );
}

export default Education;
