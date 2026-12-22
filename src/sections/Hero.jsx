import DocumentButton from "../components/DocumentButton";

import { useState, useEffect } from "react";
import usePublicProfile from "../hooks/usePublicProfile";
import usePublicPortfolio from "../hooks/usePublicPortfolio";
import PublicSectionState from "../components/PublicSectionState";

function Hero() {
  const {
    personalInfo,
    loading,
    error,
    refresh,
  } = usePublicProfile();

  const { data } = usePublicPortfolio();

  const [roleIndex, setRoleIndex] = useState(0);

  const roleCount = personalInfo?.roles.length ?? 0;

  useEffect(() => {
    if (roleCount <= 1) return;

    const interval = setInterval(() => {
      setRoleIndex(
        (previous) => (previous + 1) % roleCount
      );
    }, 3000);

    return () => clearInterval(interval);
  }, [roleCount]);

  if (loading || error || !personalInfo) {
    return (
      <PublicSectionState
        id="home"
        title="Welcome"
        loading={loading}
        error={error}
        onRetry={refresh}
        emptyMessage="No published profile is available."
      />
    );
  }

  const nameParts = personalInfo.name.trim().split(/\s+/);

  const firstName = nameParts[0];
  const remainingName = nameParts.slice(1).join(" ");

  const currentRole =
    roleCount > 0
      ? personalInfo.roles[roleIndex % roleCount]
      : personalInfo.title;

  const currentStack = [
    ...new Set(
      (data.skills ?? [])
        .filter((category) => !category.is_learning)
        .flatMap((category) =>
          (Array.isArray(category.skills) ? category.skills : []).map((skill) => skill.name)
        )
    ),
  ].slice(0, 5);

  const emailHref =
    /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(
      personalInfo.email
    )
      ? `mailto:${personalInfo.email}`
      : null;

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center
      overflow-hidden pt-28 pb-16"
    >
      {/* Background Grid */}

      <div
        className="absolute inset-0 pointer-events-none
        opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg, #1e293b 1px, transparent 1px)",
          backgroundSize: "50px 50px",
        }}
      />

      {/* Background Glow */}

      <div className="absolute top-1/4 right-0
        w-96 h-96 bg-cyan-500/10 rounded-full
        blur-[120px] pointer-events-none"
      />

      <div className="absolute bottom-0 left-0
        w-80 h-80 bg-violet-600/10 rounded-full
        blur-[120px] pointer-events-none"
      />

      <div className="relative z-10 max-w-7xl
        w-full mx-auto px-6 lg:px-8 grid
        lg:grid-cols-2 gap-16 items-center">

        {/* LEFT SIDE */}

        <div>

          {/* Availability Badge */}

          {personalInfo.availability && (
            <div className="inline-flex items-center
              gap-2 px-4 py-2 rounded-full
              border border-emerald-500/30
              bg-emerald-500/10 text-emerald-400
              text-sm font-mono mb-8">

              <span className="w-2 h-2 rounded-full
                bg-emerald-400 motion-safe:animate-pulse"
              />

              {personalInfo.availability}
            </div>
          )}

          {/* Introduction */}

          <p className="text-slate-400 font-mono
            text-lg mb-4">
            Hello, World! I'm
          </p>

          {/* Dynamic Name */}

          <h1 className="text-5xl sm:text-6xl
            xl:text-8xl font-bold tracking-tight
            leading-tight">

            <span className="text-white">
              {firstName}
            </span>

            {remainingName && (
              <>
                <br />

                <span className="bg-gradient-to-r
                  from-cyan-400 to-violet-500
                  bg-clip-text text-transparent">

                  {remainingName}.

                </span>
              </>
            )}
          </h1>

          {/* Animated Professional Roles */}

          <div className="mt-6 min-h-16
            text-xl sm:text-2xl
            text-cyan-400 font-mono">

            {currentRole}

            <span
              aria-hidden="true"
              className="motion-safe:animate-pulse"
            >
              _
            </span>
          </div>

          {/* Tagline */}

          <p className="text-slate-400 text-lg
            leading-relaxed max-w-xl mt-3">

            {personalInfo.tagline}

          </p>

          {/* Action Buttons */}

          <div className="flex flex-wrap gap-4 mt-8">

            <a
              href="#projects"
              className="px-7 py-3.5 rounded-lg
              bg-cyan-400 text-black font-semibold
              hover:bg-cyan-300
              hover:shadow-[0_0_25px_#00e5ff50]
              transition-all duration-300"
            >
              View Projects →
            </a>

            {personalInfo.hasResume && (
              <DocumentButton document={personalInfo.resumeDocument}
                download={`${personalInfo.name.replace(/\s+/g, "_")}_Resume.pdf`}
                className="px-7 py-3.5 rounded-lg
                border border-cyan-400/50
                text-cyan-400 font-semibold
                hover:bg-cyan-400/10
                transition-all duration-300"
              >
                Download CV ↓
              </DocumentButton>
            )}

          </div>

          {/* Social Links */}

          <div className="flex flex-wrap gap-6
            mt-10 text-sm font-mono">

            {personalInfo.github && (
              <a
                href={personalInfo.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400
                hover:text-cyan-400 transition-colors"
              >
                GitHub ↗
              </a>
            )}

            {personalInfo.linkedin && (
              <a
                href={personalInfo.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400
                hover:text-cyan-400 transition-colors"
              >
                LinkedIn ↗
              </a>
            )}

            {emailHref && (
              <a
                href={emailHref}
                className="text-slate-400
                hover:text-cyan-400 transition-colors"
              >
                Email ↗
              </a>
            )}

          </div>
        </div>

        {/* RIGHT SIDE */}

        <div className="flex flex-col
          items-center justify-center gap-10">

          {/* Professional Photograph */}

          <div className="relative">

            <div className="absolute -inset-5
              rounded-full border border-dashed
              border-cyan-400/30"
            />

            <div className="absolute -inset-2
              rounded-full bg-gradient-to-r
              from-cyan-400 to-violet-600
              blur-xl opacity-30"
            />

            {personalInfo.profileImage ? (
              <img
                src={personalInfo.profileImage}
                alt={personalInfo.name}
                className="relative w-56 h-56
                sm:w-72 sm:h-72 lg:w-80 lg:h-80
                rounded-full object-cover
                border-2 border-cyan-400
                shadow-[0_0_35px_#00e5ff30]"
              />
            ) : (
              <div className="relative w-56 h-56
                sm:w-72 sm:h-72 lg:w-80 lg:h-80
                rounded-full border-2 border-cyan-400
                bg-slate-900 flex items-center
                justify-center text-6xl
                font-bold text-cyan-400">

                {personalInfo.shortName}

              </div>
            )}

          </div>

          {/* Developer Terminal */}

          <div className="w-full max-w-md
            bg-[#0D1424]/90 border
            border-slate-700 rounded-xl
            overflow-hidden shadow-2xl">

            {/* Terminal Header */}

            <div className="flex items-center
              gap-2 px-4 py-3 border-b
              border-slate-700 bg-[#111827]">

              <span className="w-3 h-3
                rounded-full bg-red-500"
              />

              <span className="w-3 h-3
                rounded-full bg-yellow-500"
              />

              <span className="w-3 h-3
                rounded-full bg-green-500"
              />

              <span className="ml-3
                text-xs text-slate-400 font-mono">

                {firstName.toLowerCase()}@portfolio:~

              </span>

            </div>

            {/* Terminal Content */}

            <div className="p-5 font-mono
              text-sm space-y-3">

              <p className="text-emerald-400">
                $ whoami
              </p>

              <p className="text-slate-300">
                {personalInfo.name}
              </p>

              <p className="text-emerald-400">
                $ current_stack
              </p>

              <p className="text-cyan-400">
                {currentStack.length > 0
                  ? currentStack.join(" | ")
                  : "Not available"}
              </p>

              <p className="text-emerald-400">
                $ mission
              </p>

              <p className="text-slate-300">
                {personalInfo.tagline}
              </p>

              <p className="text-emerald-400">
                $ <span className="motion-safe:animate-pulse">_</span>
              </p>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
