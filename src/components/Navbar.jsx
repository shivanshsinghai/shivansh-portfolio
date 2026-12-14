
import { useState, useEffect } from "react";
import { Menu, X, Download } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

const navLinks = [
  { name: "Home", href: "#home" },
  { name: "About", href: "#about" },
  { name: "Skills", href: "#skills" },
  { name: "Projects", href: "#projects" },
  { name: "Education", href: "#education" },
  { name: "Certifications", href: "#certifications" },
  { name: "Publications", href: "#publications" },
  { name: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("#home");
  const [scrolled, setScrolled] = useState(false);

  const reduceMotion = useReducedMotion();

  // DETECT CURRENT SECTION

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 30);

      const offset = 150;
      let currentSection = "#home";

      for (const link of navLinks) {
        const section = document.getElementById(
          link.href.substring(1)
        );

        if (
          section &&
          section.getBoundingClientRect().top <= offset
        ) {
          currentSection = link.href;
        }
      }

      setActiveSection(currentSection);
    }

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  // CLOSE MENU ON ESCAPE

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function handleNavigation(href) {
    setActiveSection(href);
    setIsOpen(false);
  }

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50
      backdrop-blur-xl border-b
      transition-all duration-300 ${
        scrolled
          ? "bg-[#050810]/95 border-slate-800 shadow-lg"
          : "bg-[#050810]/80 border-slate-800/50"
      }`}
    >
      <nav
        aria-label="Main navigation"
        className="max-w-7xl mx-auto px-6 lg:px-8
        h-20 flex items-center justify-between gap-6"
      >

        {/* LOGO */}

        <a
          href="#home"
          onClick={() => handleNavigation("#home")}
          className="text-cyan-400 font-mono
          font-bold text-2xl whitespace-nowrap
          hover:text-cyan-300 transition-colors"
        >
          {"<SS />"}
        </a>

        {/* DESKTOP NAVIGATION */}

        <div className="hidden xl:flex items-center gap-6">

          {navLinks.map((link) => {
            const isActive = activeSection === link.href;

            return (
              <a
                key={link.name}
                href={link.href}
                onClick={() => handleNavigation(link.href)}
                aria-current={isActive ? "location" : undefined}
                className={`relative py-2 text-sm
                font-medium transition-colors duration-300 ${
                  isActive
                    ? "text-cyan-400"
                    : "text-slate-300 hover:text-cyan-400"
                }`}
              >
                {link.name}

                {isActive && (
                  <motion.span
                    layoutId={
                      reduceMotion ? undefined : "activeNav"
                    }
                    className="absolute bottom-0 left-0
                    right-0 h-[2px] rounded-full
                    bg-gradient-to-r
                    from-cyan-400 to-violet-500"
                    transition={{
                      duration: reduceMotion ? 0 : 0.25,
                    }}
                  />
                )}
              </a>
            );
          })}

        </div>

        {/* RESUME BUTTON */}

        <a
          href="/documents/resume.pdf"
          download
          className="hidden xl:inline-flex items-center
          gap-2 px-5 py-3 rounded-lg
          border border-cyan-400/30
          text-cyan-400 text-sm font-semibold
          hover:bg-cyan-400 hover:text-[#050810]
          hover:shadow-[0_0_20px_#22d3ee30]
          transition-all duration-300"
        >
          Resume
          <Download size={15} />
        </a>

        {/* MOBILE MENU BUTTON */}

        <button
          type="button"
          onClick={() => setIsOpen((previous) => !previous)}
          className="xl:hidden text-cyan-400 p-2
          rounded-lg hover:bg-cyan-400/10"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
        >
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>

      </nav>

      {/* MOBILE NAVIGATION */}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.25,
            }}
            className="xl:hidden overflow-hidden
            bg-[#0D1424] border-t border-slate-800"
          >

            <div className="max-h-[calc(100dvh-80px)]
              overflow-y-auto px-6 py-6">

              <div className="flex flex-col gap-2">

                {navLinks.map((link) => {
                  const isActive =
                    activeSection === link.href;

                  return (
                    <a
                      key={link.name}
                      href={link.href}
                      onClick={() =>
                        handleNavigation(link.href)
                      }
                      aria-current={
                        isActive ? "location" : undefined
                      }
                      className={`px-4 py-3 rounded-lg
                      text-sm font-medium border
                      transition-all duration-300 ${
                        isActive
                          ? "text-cyan-400 bg-cyan-400/10 border-cyan-400/20"
                          : "text-slate-300 border-transparent hover:text-cyan-400 hover:bg-cyan-400/5"
                      }`}
                    >
                      {link.name}
                    </a>
                  );
                })}

                <a
                  href="/documents/resume.pdf"
                  download
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center
                  gap-2 mt-4 px-5 py-3 rounded-lg
                  border border-cyan-400/40
                  text-cyan-400 font-semibold
                  hover:bg-cyan-400 hover:text-[#050810]
                  transition-all duration-300"
                >
                  Download Resume
                  <Download size={16} />
                </a>

              </div>

            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </header>
  );
}
