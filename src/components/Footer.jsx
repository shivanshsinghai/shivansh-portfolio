
import {
  Mail,
  Code2,
  BriefcaseBusiness,
  ArrowUp,
  ArrowUpRight,
  Download,
  Heart,
} from "lucide-react";

const quickLinks = [
  { name: "Home", href: "#home" },
  { name: "About Me", href: "#about" },
  { name: "Technical Skills", href: "#skills" },
  { name: "Projects", href: "#projects" },
];

const exploreLinks = [
  { name: "Education", href: "#education" },
  { name: "Certifications", href: "#certifications" },
  { name: "Publications", href: "#publications" },
  { name: "Contact", href: "#contact" },
];

const socialLinks = [
  {
    name: "GitHub",
    icon: Code2,
    url: "https://github.com/shivanshsinghai",
  },
  {
    name: "LinkedIn",
    icon: BriefcaseBusiness,
    url: "https://www.linkedin.com/in/shivanshsingh-ai",
  },
  {
    name: "Email",
    icon: Mail,
    url: "mailto:aiml.sk.singh@gmail.com",
  },
];

const technologies = [
  "React",
  "Vite",
  "Tailwind CSS",
  "Motion",
];

export default function Footer() {

  const currentYear = new Date().getFullYear();

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches ? "auto" : "smooth",
    });
  }

  return (
    <footer className="relative overflow-hidden
      bg-[#050810] border-t border-slate-800/70">

      {/* GRADIENT TOP BORDER */}

      <div className="absolute top-0 left-0
        w-full h-px bg-gradient-to-r
        from-transparent via-cyan-400/60
        to-transparent"
      />

      {/* BACKGROUND GLOW */}

      <div className="absolute bottom-0 left-0
        w-80 h-80 bg-cyan-500/5 rounded-full
        blur-[120px] pointer-events-none"
      />

      <div className="absolute top-0 right-0
        w-80 h-80 bg-violet-500/5 rounded-full
        blur-[120px] pointer-events-none"
      />

      <div className="relative max-w-7xl
        mx-auto px-6 lg:px-8 pt-16 pb-8">

        {/* MAIN FOOTER GRID */}

        <div className="grid grid-cols-1
          sm:grid-cols-2 lg:grid-cols-4
          gap-12 mb-14">

          {/* PERSONAL BRAND */}

          <div className="sm:col-span-2
            lg:col-span-1">

            <a
              href="#home"
              className="inline-block text-cyan-400
              font-mono font-bold text-3xl mb-5"
            >
              {"<SS />"}
            </a>

            <h3 className="text-xl
              font-bold text-white mb-2">

              Shivansh Singh

            </h3>

            <p className="text-cyan-400
              text-sm font-medium mb-4">

              Aspiring AI/ML Engineer

            </p>

            <p className="text-slate-400
              text-sm leading-relaxed">

              Turning data into insights,
              ideas into solutions, and ambition
              into meaningful innovation.

            </p>

            {/* SOCIAL ICONS */}

            <div className="flex gap-3 mt-6">

              {socialLinks.map(
                ({ name, icon: Icon, url }) => (

                  <a
                    key={name}
                    href={url}
                    target={
                      name === "Email"
                        ? undefined
                        : "_blank"
                    }
                    rel={
                      name === "Email"
                        ? undefined
                        : "noopener noreferrer"
                    }
                    aria-label={name}
                    title={name}
                    className="w-11 h-11 rounded-lg
                    flex items-center justify-center
                    bg-[#0D1424] border border-slate-800
                    text-slate-400
                    hover:text-cyan-400
                    hover:border-cyan-400/50
                    hover:-translate-y-1
                    hover:shadow-[0_0_20px_#22d3ee15]
                    transition-all duration-300"
                  >

                    <Icon size={19} />

                  </a>

                )
              )}

            </div>

          </div>


          {/* QUICK LINKS */}

          <div>

            <h3 className="text-white
              font-semibold mb-6">

              Quick Links

            </h3>

            <ul className="space-y-4">

              {quickLinks.map((link) => (

                <li key={link.name}>

                  <a
                    href={link.href}
                    className="group inline-flex
                    items-center gap-2
                    text-slate-400 text-sm
                    hover:text-cyan-400
                    transition-colors duration-300"
                  >

                    <span className="text-cyan-400
                      opacity-0 group-hover:opacity-100
                      transition-opacity">

                      →

                    </span>

                    {link.name}

                  </a>

                </li>

              ))}

            </ul>

          </div>


          {/* EXPLORE LINKS */}

          <div>

            <h3 className="text-white
              font-semibold mb-6">

              Explore

            </h3>

            <ul className="space-y-4">

              {exploreLinks.map((link) => (

                <li key={link.name}>

                  <a
                    href={link.href}
                    className="group inline-flex
                    items-center gap-2
                    text-slate-400 text-sm
                    hover:text-cyan-400
                    transition-colors duration-300"
                  >

                    <span className="text-cyan-400
                      opacity-0 group-hover:opacity-100
                      transition-opacity">

                      →

                    </span>

                    {link.name}

                  </a>

                </li>

              ))}

            </ul>

          </div>


          {/* LET'S CONNECT */}

          <div>

            <h3 className="text-white
              font-semibold mb-6">

              Let's Connect

            </h3>

            <p className="text-slate-400
              text-sm leading-relaxed mb-5">

              Interested in working together
              or discussing an opportunity?

            </p>

            <a
              href="mailto:aiml.sk.singh@gmail.com"
              className="inline-flex items-center
              gap-2 text-cyan-400 text-sm
              break-all hover:text-cyan-300
              transition-colors"
            >

              <Mail size={16} className="shrink-0" />

              aiml.sk.singh@gmail.com

            </a>

            <div className="mt-6">

              <a
                href="/documents/resume.pdf"
                download
                className="inline-flex items-center
                justify-center gap-2 px-5 py-3
                rounded-lg border border-cyan-400/30
                text-cyan-400 text-sm font-medium
                hover:bg-cyan-400 hover:text-[#050810]
                transition-all duration-300"
              >

                <Download size={16} />

                Download Resume

              </a>

            </div>

            <a
              href="#contact"
              className="inline-flex items-center
              gap-2 text-slate-400 text-sm mt-5
              hover:text-cyan-400 transition-colors"
            >

              Get in touch

              <ArrowUpRight size={15} />

            </a>

          </div>

        </div>


        {/* PERSONAL PHILOSOPHY */}

        <div className="relative overflow-hidden
          rounded-2xl border border-slate-800
          bg-gradient-to-r from-cyan-500/5
          to-violet-500/5 p-8 text-center mb-10">

          <p className="font-mono text-xs
            tracking-widest text-cyan-400 mb-3">

            // PERSONAL PHILOSOPHY

          </p>

          <h3 className="text-2xl md:text-3xl
            font-bold text-white mb-3">

            Learn. Build.{" "}

            <span className="bg-gradient-to-r
              from-cyan-400 to-violet-500
              bg-clip-text text-transparent">

              Evolve.

            </span>

          </h3>

          <p className="text-slate-400 text-sm">

            Never stop becoming better.

          </p>

        </div>


        {/* COPYRIGHT AND BACK TO TOP */}

        <div className="border-t border-slate-800
          pt-8">

          <div className="flex flex-col
            md:flex-row items-center
            justify-between gap-6">

            <p className="text-slate-500
              text-sm text-center md:text-left">

              © {currentYear} Shivansh Singh.
              All rights reserved.

            </p>

            <div className="flex items-center
              flex-wrap justify-center gap-2
              text-slate-500 text-sm">

              Designed & Developed with

              <Heart
                size={15}
                className="text-cyan-400"
              />

              by

              <span className="text-cyan-400
                font-medium">

                Shivansh Singh

              </span>

            </div>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              title="Back to top"
              className="group flex items-center
              gap-2 px-4 py-3 rounded-lg
              bg-[#0D1424] border border-slate-800
              text-slate-400 text-xs
              hover:text-cyan-400
              hover:border-cyan-400/40
              transition-all duration-300"
            >

              Back to Top

              <ArrowUp
                size={16}
                className="group-hover:-translate-y-1
                transition-transform"
              />

            </button>

          </div>


          {/* TECHNOLOGY CREDITS */}

          <div className="flex flex-wrap
            justify-center items-center
            gap-2 mt-8">

            <span className="text-slate-600
              text-xs font-mono mr-1">

              BUILT WITH

            </span>

            {technologies.map((technology) => (

              <span
                key={technology}
                className="px-3 py-1.5 rounded-md
                bg-slate-800/40
                border border-slate-800
                text-slate-400 text-xs font-mono"
              >

                {technology}

              </span>

            ))}

          </div>

        </div>

      </div>

    </footer>
  );
}
