import usePublicSettings from "../hooks/usePublicSettings";
import DocumentButton from "./DocumentButton";

import {
  Mail,
  Code2,
  BriefcaseBusiness,
  ArrowUp,
  ArrowUpRight,
  Download,
  Heart,
} from "lucide-react";

import usePublicProfile from "../hooks/usePublicProfile";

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

function FooterLinks({ title, links }) {
  return (
    <div>
      <h3 className="text-white font-semibold mb-6">
        {title}
      </h3>

      <ul className="space-y-4">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className="text-slate-400 text-sm
              hover:text-cyan-400
              transition-colors duration-300"
            >
              {link.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const { personalInfo } = usePublicProfile();

  const currentYear = new Date().getFullYear();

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

  const email = personalInfo?.email?.trim() || "";

  const validEmail =
    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(
      email
    );

  const resumeUrl = personalInfo?.hasResume || false;

  const socialLinks = [
    {
      name: "GitHub",
      icon: Code2,
      url: personalInfo?.github,
      external: true,
    },
    {
      name: "LinkedIn",
      icon: BriefcaseBusiness,
      url: personalInfo?.linkedin,
      external: true,
    },
    {
      name: "Email",
      icon: Mail,
      url: validEmail ? `mailto:${email}` : null,
      external: false,
    },
  ].filter((link) => Boolean(link.url));

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "auto"
        : "smooth",
    });
  }

  return (
    <footer
      className="relative overflow-hidden
      bg-[#050810] border-t border-slate-800/70"
    >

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

          <div>

            <a
              href="#home"
              className="inline-flex items-center
              gap-3 mb-6 group"
            >

              <div className="w-12 h-12
                rounded-xl border
                border-cyan-400/40
                bg-cyan-400/10
                flex items-center justify-center
                text-cyan-400 font-bold font-mono
                group-hover:bg-cyan-400
                group-hover:text-black
                transition-all duration-300">

                {initials}

              </div>

              <div>

                <h3 className="text-white
                  font-semibold">

                  {name}

                </h3>

                <p className="text-cyan-400
                  text-xs font-mono">

                  PORTFOLIO

                </p>

              </div>

            </a>

            {personalInfo?.title && (
              <p className="text-slate-300
                text-sm font-medium mb-3">

                {personalInfo.title}

              </p>
            )}

            {personalInfo?.tagline && (
              <p className="text-slate-400
                text-sm leading-relaxed">

                {personalInfo.tagline}

              </p>
            )}

            {personalInfo?.location && (
              <p className="text-slate-500
                text-xs mt-4">

                {personalInfo.location}

              </p>
            )}

            {personalInfo?.availability && (
              <div className="inline-flex
                items-center gap-2 mt-5
                px-3 py-2 rounded-lg
                border border-slate-700
                bg-slate-800/40">

                <span className="w-2 h-2
                  rounded-full bg-cyan-400"
                />

                <span className="text-slate-300
                  text-xs">

                  {personalInfo.availability}

                </span>

              </div>
            )}

          </div>

          {/* QUICK LINKS */}

          <FooterLinks
            title="Quick Links"
            links={quickLinks}
          />

          {/* EXPLORE LINKS */}

          <FooterLinks
            title="Explore"
            links={exploreLinks}
          />

          {/* SOCIAL LINKS */}

          <div>

            <h3 className="text-white
              font-semibold mb-6">

              Connect With Me

            </h3>

            <div className="space-y-3">

              {socialLinks.map((link) => {
                const Icon = link.icon;

                return (
                  <a
                    key={link.name}
                    href={link.url}
                    target={
                      link.external
                        ? "_blank"
                        : undefined
                    }
                    rel={
                      link.external
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="group flex
                    items-center justify-between
                    gap-3 px-4 py-3 rounded-lg
                    border border-slate-800
                    bg-[#0D1424]
                    text-slate-400 text-sm
                    hover:text-cyan-400
                    hover:border-cyan-400/40
                    transition-all duration-300"
                  >

                    <span className="flex
                      items-center gap-3">

                      <Icon
                        size={18}
                        aria-hidden="true"
                      />

                      {link.name}

                    </span>

                    <ArrowUpRight
                      size={15}
                      aria-hidden="true"
                      className="group-hover:translate-x-1
                      group-hover:-translate-y-1
                      transition-transform"
                    />

                  </a>
                );
              })}

              {resumeUrl && (
                <DocumentButton document={personalInfo.resumeDocument}
                  download
                  className="flex items-center
                  justify-center gap-3
                  px-4 py-3 rounded-lg
                  border border-cyan-400/40
                  text-cyan-400 text-sm
                  font-semibold
                  hover:bg-cyan-400
                  hover:text-black
                  transition-all duration-300"
                >

                  <Download size={17} />

                  Download Resume

                </DocumentButton>
              )}

              {socialLinks.length === 0 &&
                !resumeUrl && (
                  <p className="text-slate-500
                    text-sm">

                    Contact links are currently
                    unavailable.

                  </p>
                )}

            </div>

          </div>

        </div>

        {/* COPYRIGHT AND BACK TO TOP */}

        <div className="border-t
          border-slate-800 pt-8">

          <div className="flex flex-col
            md:flex-row items-center
            justify-between gap-6">

            <p className="text-slate-500
              text-sm text-center md:text-left">

              © {currentYear}{" "}
              {personalInfo?.name && (
                <>{personalInfo.name}. </>
              )}
              {settings?.footer_text || "All rights reserved."}

            </p>

            {personalInfo?.name && (
              <div className="flex items-center
                flex-wrap justify-center gap-2
                text-slate-500 text-sm">

                Designed & Developed with

                <Heart
                  size={15}
                  className="text-cyan-400"
                  aria-hidden="true"
                />

                by

                <span className="text-cyan-400
                  font-medium">

                  {personalInfo.name}

                </span>

              </div>
            )}

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="group flex items-center
              gap-2 px-4 py-3 rounded-lg
              bg-[#0D1424]
              border border-slate-800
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

        </div>

      </div>

    </footer>
  );
}
