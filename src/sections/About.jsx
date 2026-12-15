
import { personalInfo } from "../data/portfolio";

function About() {

  const highlights = [
    {
      icon: "🎓",
      title: "Education",
      description: "Bachelor of Computer Applications",
      color: "text-cyan-400",
    },
    {
      icon: "📊",
      title: "Current Focus",
      description: "Data Science & Analytics",
      color: "text-violet-400",
    },
    {
      icon: "🧠",
      title: "Career Goal",
      description: "AI/ML Engineer",
      color: "text-emerald-400",
    },
    {
      icon: "💻",
      title: "Core Technologies",
      description: "Python • SQL • Power BI",
      color: "text-cyan-400",
    },
  ];

  const stats = [
    {
      value: "BCA",
      label: "Graduate",
    },
    {
      value: "Data Science",
      label: "Current Focus",
    },
    {
      value: "AI/ML",
      label: "Career Direction",
    },
  ];

  return (

    <section
      id="about"
      className="relative py-24 scroll-mt-20
      overflow-hidden border-t border-slate-800/50"
    >

      {/* Background Glow */}

      <div className="absolute top-0 left-0
        w-96 h-96 bg-violet-600/5
        rounded-full blur-[120px]
        pointer-events-none"
      />


      {/* Main Container */}

      <div className="relative max-w-7xl
        mx-auto px-6 lg:px-8">


        {/* Section Heading */}

        <div className="mb-14">

          <p className="text-cyan-400
            font-mono text-sm tracking-widest mb-4">

            01 / ABOUT ME

          </p>

          <h2 className="text-4xl md:text-5xl
            font-bold text-white">

            Behind the{" "}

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

        </div>


        {/* Two Column Layout */}

        <div className="grid lg:grid-cols-2
          gap-12 lg:gap-16 items-start">


          {/* LEFT SIDE - Biography */}

          <div>

            <h3 className="text-2xl font-semibold
              text-white mb-6">

              Who am I?

            </h3>

            <div className="space-y-5">

              {personalInfo.about.map((paragraph, index) => (

                <p
                  key={index}
                  className="text-slate-400
                  text-base md:text-lg
                  leading-relaxed"
                >

                  {paragraph}

                </p>

              ))}

            </div>


            {/* Location */}

            <div className="flex items-center
              gap-3 mt-8 text-cyan-400
              font-mono text-sm">

              <span aria-hidden="true">📍</span>

              {personalInfo.location}

            </div>


            {/* Contact Button */}

            <a
              href="#contact"
              className="inline-flex items-center
              gap-2 mt-8 px-6 py-3
              border border-cyan-400/40
              rounded-lg text-cyan-400
              hover:bg-cyan-400/10
              transition-all duration-300"
            >

              Let's Connect →

            </a>

          </div>


          {/* RIGHT SIDE - Highlight Cards */}

          <div className="grid gap-4">

            {highlights.map((item) => (

              <div
                key={item.title}
                className="group flex items-center
                gap-5 p-6 rounded-xl
                bg-[#0D1424]
                border border-slate-800
                hover:border-cyan-400/40
                hover:-translate-y-1
                hover:shadow-[0_0_25px_#00e5ff10]
                transition-all duration-300"
              >

                {/* Icon Container */}

                <div className="w-14 h-14
                  shrink-0 rounded-xl
                  bg-slate-800/70
                  flex items-center
                  justify-center text-2xl">

                  <span aria-hidden="true">
                    {item.icon}
                  </span>

                </div>


                {/* Card Content */}

                <div>

                  <h3 className={`font-semibold
                    text-lg ${item.color}`}>

                    {item.title}

                  </h3>

                  <p className="text-slate-400
                    text-sm mt-1">

                    {item.description}

                  </p>

                </div>

              </div>

            ))}

          </div>

        </div>


        {/* Professional and Career Statistics */}

        <div className="grid grid-cols-1
          sm:grid-cols-3 gap-6 mt-16">

          {stats.map((stat) => (

            <div
              key={stat.label}
              className="text-center p-6 lg:p-8
              rounded-xl bg-[#0D1424]/60
              border border-slate-800
              hover:border-cyan-400/30
              transition-all duration-300
              flex flex-col items-center justify-center"
            >

              <h3 className="text-2xl md:text-3xl
                lg:text-4xl font-bold
                bg-gradient-to-r
                from-cyan-400 to-violet-500
                bg-clip-text text-transparent">

                {stat.value}

              </h3>

              <p className="text-slate-400
                text-sm mt-3 font-mono">

                {stat.label}

              </p>

            </div>

          ))}

        </div>

      </div>

    </section>

  );
}

export default About;
