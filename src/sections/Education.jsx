
import { education, training } from "../data/portfolio";

function Education() {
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

            A journey of continuous learning,
            academic development and technical growth.

          </p>

        </div>


        {/* TWO COLUMN LAYOUT */}

        <div className="grid grid-cols-1
          lg:grid-cols-2 gap-12 lg:gap-16">


          {/* EDUCATION TIMELINE */}

          <div>

            <div className="flex items-center
              gap-4 mb-10">

              <div className="w-12 h-12 rounded-xl
                bg-cyan-400/10 text-cyan-400
                flex items-center justify-center
                font-mono font-bold">

                EDU

              </div>

              <h3 className="text-2xl
                font-semibold text-white">

                Education

              </h3>

            </div>


            <div className="relative border-l
              border-cyan-400/25 ml-3 pl-8
              space-y-8">

              {education.map((item) => (

                <article
                  key={item.degree}
                  className="relative p-6 md:p-7
                  rounded-2xl bg-[#0D1424]
                  border border-slate-800
                  hover:border-cyan-400/40
                  hover:-translate-y-1
                  hover:shadow-[0_0_25px_#00e5ff10]
                  transition-all duration-300"
                >

                  {/* TIMELINE DOT */}

                  <div className="absolute
                    -left-[41px] top-8
                    w-4 h-4 rounded-full
                    bg-cyan-400 border-4
                    border-[#050810]
                    shadow-[0_0_12px_#22d3ee80]"
                    aria-hidden="true"
                  />


                  {/* YEAR */}

                  <span className="inline-block
                    px-3 py-1 rounded-md
                    bg-cyan-400/10 text-cyan-400
                    font-mono text-sm mb-4">

                    {item.year}

                  </span>


                  {/* DEGREE */}

                  <h4 className="text-xl
                    font-semibold text-white
                    leading-relaxed">

                    {item.degree}

                  </h4>


                  {/* INSTITUTION */}

                  <p className="text-cyan-400
                    font-medium mt-3">

                    {item.institution}

                  </p>


                  {/* LOCATION */}

                  <p className="text-slate-400
                    text-sm mt-2">

                    {item.location}

                  </p>


                  {/* BCA CGPA */}

                  {item.degree ===
                    "Bachelor of Computer Applications" && (

                    <div className="mt-5
                      pt-5 border-t border-slate-800">

                      <p className="text-slate-400
                        text-xs font-mono mb-2">

                        ACADEMIC CGPA

                      </p>

                      <p className="text-2xl
                        font-bold text-cyan-400">

                        7.9
                        <span className="text-sm
                          text-slate-500 font-normal">

                          {" "}/ 10

                        </span>

                      </p>

                    </div>

                  )}

                </article>

              ))}

            </div>

          </div>


          {/* PROFESSIONAL TRAINING TIMELINE */}

          <div>

            <div className="flex items-center
              gap-4 mb-10">

              <div className="w-12 h-12 rounded-xl
                bg-violet-400/10 text-violet-400
                flex items-center justify-center
                font-mono font-bold">

                DEV

              </div>

              <h3 className="text-2xl
                font-semibold text-white">

                Professional Training

              </h3>

            </div>


            <div className="relative border-l
              border-violet-400/25 ml-3 pl-8
              space-y-8">

              {training.map((item) => (

                <article
                  key={item.title}
                  className="relative p-6 md:p-7
                  rounded-2xl bg-[#0D1424]
                  border border-slate-800
                  hover:border-violet-400/40
                  hover:-translate-y-1
                  hover:shadow-[0_0_25px_#8b5cf610]
                  transition-all duration-300"
                >

                  {/* TIMELINE DOT */}

                  <div className="absolute
                    -left-[41px] top-8
                    w-4 h-4 rounded-full
                    bg-violet-400 border-4
                    border-[#050810]
                    shadow-[0_0_12px_#8b5cf680]"
                    aria-hidden="true"
                  />


                  {/* DURATION AND STATUS */}

                  <div className="flex flex-wrap
                    items-center gap-3 mb-4">

                    <span className="px-3 py-1
                      rounded-md bg-violet-400/10
                      text-violet-400 font-mono
                      text-xs">

                      {item.duration}

                    </span>

                    {item.duration.includes("Present") && (

                      <span className="inline-flex
                        items-center gap-2 px-3 py-1
                        rounded-full bg-emerald-400/10
                        text-emerald-400 text-xs
                        border border-emerald-400/20">

                        <span className="w-2 h-2
                          rounded-full bg-emerald-400
                          motion-safe:animate-pulse"
                        />

                        Ongoing

                      </span>

                    )}

                  </div>


                  {/* TRAINING TITLE */}

                  <h4 className="text-xl
                    font-semibold text-white
                    leading-relaxed">

                    {item.title}

                  </h4>


                  {/* INSTITUTION */}

                  <p className="text-violet-400
                    font-medium mt-3">

                    {item.institution}

                  </p>


                  {/* LOCATION */}

                  <p className="text-slate-400
                    text-sm mt-2">

                    {item.location}

                  </p>


                  {/* DESCRIPTION */}

                  <div className="mt-5 pt-5
                    border-t border-slate-800">

                    <p className="text-slate-400
                      text-sm leading-relaxed">

                      {item.description}

                    </p>

                  </div>

                </article>

              ))}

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
