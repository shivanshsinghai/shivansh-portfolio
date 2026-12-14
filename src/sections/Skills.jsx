
import { skills } from "../data/portfolio";

function Skills() {

  const categoryStyles = [
    {
      icon: "</>",
      color: "text-cyan-400",
      background: "bg-cyan-400/10",
      border: "hover:border-cyan-400/50",
    },
    {
      icon: "Σ",
      color: "text-violet-400",
      background: "bg-violet-400/10",
      border: "hover:border-violet-400/50",
    },
    {
      icon: "▥",
      color: "text-emerald-400",
      background: "bg-emerald-400/10",
      border: "hover:border-emerald-400/50",
    },
    {
      icon: "DB",
      color: "text-amber-400",
      background: "bg-amber-400/10",
      border: "hover:border-amber-400/50",
    },
    {
      icon: ">_",
      color: "text-blue-400",
      background: "bg-blue-400/10",
      border: "hover:border-blue-400/50",
    },
    {
      icon: "AI",
      color: "text-purple-400",
      background: "bg-purple-400/10",
      border: "hover:border-purple-400/50",
    },
  ];

  return (

    <section
      id="skills"
      className="relative py-24 scroll-mt-20
      overflow-hidden border-t border-slate-800/50"
    >

      {/* Background Glow */}

      <div className="absolute top-1/4 right-0
        w-96 h-96 bg-cyan-500/5 rounded-full
        blur-[120px] pointer-events-none"
      />

      <div className="relative max-w-7xl
        mx-auto px-6 lg:px-8">


        {/* Section Heading */}

        <div className="mb-14">

          <p className="text-cyan-400 font-mono
            text-sm tracking-widest mb-4">

            02 / TECHNICAL SKILLS

          </p>

          <h2 className="text-4xl md:text-5xl
            font-bold text-white">

            My Technical{" "}

            <span className="bg-gradient-to-r
              from-cyan-400 to-violet-500
              bg-clip-text text-transparent">

              Arsenal.

            </span>

          </h2>

          <div className="w-20 h-1 mt-6
            rounded-full bg-gradient-to-r
            from-cyan-400 to-violet-500"
          />

          <p className="text-slate-400 text-lg
            max-w-2xl mt-6 leading-relaxed">

            Technologies, tools and frameworks
            I use to transform ideas into
            intelligent, data-driven solutions.

          </p>

        </div>


        {/* Skills Grid */}

        <div className="grid grid-cols-1
          md:grid-cols-2 xl:grid-cols-3 gap-6">

          {skills.map((category, index) => {

            const style =
              categoryStyles[index % categoryStyles.length];

            return (

              <article
                key={category.category}
                className={`group p-7 rounded-2xl
                bg-[#0D1424] border border-slate-800
                ${style.border}
                hover:-translate-y-2
                hover:shadow-[0_0_30px_#00e5ff08]
                transition-all duration-300`}
              >


                {/* Category Icon */}

                <div className={`w-14 h-14
                  rounded-xl flex items-center
                  justify-center font-mono
                  text-xl font-bold mb-6
                  ${style.background}
                  ${style.color}`}
                  aria-hidden="true"
                >

                  {style.icon}

                </div>


                {/* Category Title */}

                <h3 className={`text-xl
                  font-semibold mb-5 ${style.color}`}>

                  {category.category}

                </h3>


                {/* Individual Skills */}

                <div className="flex flex-wrap gap-2">

                  {category.items.map((skill) => (

                    <span
                      key={skill}
                      className="px-3 py-2
                      text-sm text-slate-300
                      bg-slate-800/60
                      border border-slate-700/60
                      rounded-lg
                      hover:text-cyan-400
                      hover:border-cyan-400/40
                      hover:bg-cyan-400/5
                      transition-all duration-300"
                    >

                      {skill}

                    </span>

                  ))}

                </div>


                {/* Decorative Bottom Line */}

                <div className="h-px mt-7
                  bg-gradient-to-r
                  from-transparent
                  via-slate-700
                  to-transparent"
                />

                <p className="text-xs font-mono
                  text-slate-500 mt-4">

                  {category.items.length}{" "}
                  {category.category === "Currently Learning"
                    ? "learning topics"
                    : "skills & technologies"}

                </p>

              </article>

            );

          })}

        </div>


        {/* Continuous Learning Banner */}

        <div className="mt-12 p-8 rounded-2xl
          border border-cyan-400/15
          bg-gradient-to-r
          from-cyan-500/5 to-violet-500/5
          text-center">

          <p className="text-cyan-400
            font-mono text-sm md:text-lg">

            {"< Always Learning. Always Building. />"}

          </p>

          <p className="text-slate-400 mt-3
            text-sm md:text-base">

            Continuously expanding my knowledge
            in Data Science, Machine Learning
            and Artificial Intelligence.

          </p>

        </div>

      </div>

    </section>

  );
}

export default Skills;
