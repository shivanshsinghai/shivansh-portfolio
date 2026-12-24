import usePublicSettings from "../hooks/usePublicSettings";
import DocumentButton from "./DocumentButton";

import { useState, useEffect } from "react";
import { Menu, X, Download } from "lucide-react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import usePublicProfile from "../hooks/usePublicProfile";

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
  const { personalInfo } = usePublicProfile();

  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] =
    useState("#home");

  const [scrolled, setScrolled] = useState(false);

  const reduceMotion = useReducedMotion();

  const settings = usePublicSettings();
  const name = settings?.site_name || personalInfo?.name || "Portfolio";

  const initials =
    personalInfo?.shortName ||
    personalInfo?.name
      ?.split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() ||
    "P";

  const resumeUrl = personalInfo?.hasResume || false;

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
      window.removeEventListener(
        "scroll",
        handleScroll
      );

      window.removeEventListener(
        "resize",
        handleScroll
      );
    };
  }, []);

  // CLOSE MOBILE MENU WITH ESCAPE

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);

  function handleNavigation(href) {
    setActiveSection(href);
    setIsOpen(false);
  }

  return (
    <header
      className={`fixed top-0 left-0
        w-full z-50 transition-all duration-300 ${
          scrolled || isOpen
            ? "bg-[#050810]/95 backdrop-blur-xl border-b border-slate-800"
            : "bg-[#050810]/70 backdrop-blur-md"
        }`}
    >

      <nav
        aria-label="Main navigation"
        className="max-w-7xl mx-auto
        px-6 lg:px-8 h-20 flex
        items-center justify-between gap-5"
      >

        {/* DYNAMIC BRAND */}

        <a
          href="#home"
          onClick={() => handleNavigation("#home")}
          aria-label={`${name} - Home`}
          className="flex items-center
          gap-3 shrink-0 group"
        >

          <div className="w-11 h-11
            rounded-xl flex items-center
            justify-center border
            border-cyan-400/40
            bg-cyan-400/10 text-cyan-400
            font-bold font-mono
            group-hover:bg-cyan-400
            group-hover:text-black
            transition-all duration-300">

            {initials}

          </div>

          <div className="hidden sm:block">

            <p className="text-white
              font-semibold text-sm">

              {name}

            </p>

            <p className="text-cyan-400
              font-mono text-[10px]
              tracking-widest">

              PORTFOLIO

            </p>

          </div>

        </a>

        {/* DESKTOP NAVIGATION */}

        <div className="hidden xl:flex
          items-center gap-5">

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
                className={`relative text-sm
                  font-medium transition-colors
                  duration-300 whitespace-nowrap ${
                    isActive
                      ? "text-cyan-400"
                      : "text-slate-400 hover:text-cyan-400"
                  }`}
              >

                {link.name}

                {isActive && (
                  <span className="absolute
                    -bottom-2 left-0 w-full
                    h-0.5 rounded-full
                    bg-cyan-400"
                  />
                )}

              </a>
            );
          })}

        </div>

        {/* DESKTOP RESUME */}

        {resumeUrl && (
          <DocumentButton document={personalInfo.resumeDocument}
            download
            className="hidden xl:inline-flex
            items-center gap-2 shrink-0
            px-4 py-3 rounded-lg
            border border-cyan-400/40
            text-cyan-400 text-sm font-semibold
            hover:bg-cyan-400 hover:text-black
            transition-all duration-300"
          >

            Resume

            <Download size={16} />

          </DocumentButton>
        )}

        {/* MOBILE MENU BUTTON */}

        <button
          type="button"
          onClick={() =>
            setIsOpen((previous) => !previous)
          }
          className="xl:hidden text-slate-300
          hover:text-cyan-400 transition-colors"
          aria-label={
            isOpen ? "Close menu" : "Open menu"
          }
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
        >

          {isOpen
            ? <X size={28} />
            : <Menu size={28} />}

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
                        isActive
                          ? "location"
                          : undefined
                      }
                      className={`px-4 py-3
                        rounded-lg text-sm
                        font-medium border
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

                {resumeUrl && (
                  <DocumentButton document={personalInfo.resumeDocument}
                    download
                    onClick={() => setIsOpen(false)}
                    className="flex items-center
                    justify-center gap-2 mt-4
                    px-5 py-3 rounded-lg
                    border border-cyan-400/40
                    text-cyan-400 font-semibold
                    hover:bg-cyan-400 hover:text-black
                    transition-all duration-300"
                  >

                    Download Resume

                    <Download size={16} />

                  </DocumentButton>
                )}

              </div>

            </div>

          </motion.div>
        )}

      </AnimatePresence>

    </header>
  );
}
