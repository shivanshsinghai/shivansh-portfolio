
import { useState } from "react";

import usePublicProjects from "../hooks/usePublicProjects";
import PublicSectionState from "../components/PublicSectionState";

const languageColors = {
  Python: "#3572A5",
  JavaScript: "#F1E05A",
  TypeScript: "#3178C6",
  HTML: "#E34C26",
  CSS: "#563D7C",
  Java: "#B07219",
  SQL: "#E38C00",
  PLSQL: "#DAD8D8",
  "Jupyter Notebook": "#DA5B0B",
};

function ProjectCard({ project }) {
  const primaryUrl =
    project.githubUrl || project.demoUrl;

  return (
    <article
      className="group relative flex flex-col
      rounded-2xl overflow-hidden
      bg-[#0D1424] border border-slate-800
      hover:border-cyan-400/50
      hover:-translate-y-2
      hover:shadow-[0_0_30px_#22d3ee15]
      transition-all duration-300"
    >

      {/* ENTIRE CARD LINK */}

      {primaryUrl && (
        <a
          href={primaryUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View ${project.title}`}
          className="absolute inset-0 z-10
          rounded-2xl"
        />
      )}

      {/* PROJECT IMAGE */}

      {project.imageUrl && (
        <img
          src={project.imageUrl}
          alt={`${project.title} preview`}
          loading="lazy"
          className="w-full h-48 object-cover
          border-b border-slate-800"
        />
      )}

      <div className="flex flex-col flex-1 p-7">

        {/* CARD HEADER */}

        <div className="flex items-center
          justify-between gap-3 mb-6">

          <div className="w-12 h-12
            rounded-xl bg-cyan-400/10
            flex items-center justify-center
            text-cyan-400 font-mono
            font-bold text-xl">

            {"</>"}

          </div>

          {project.featured && (
            <span className="px-3 py-1
              rounded-full bg-amber-400/10
              text-amber-400 text-xs
              border border-amber-400/20">

              ★ Featured

            </span>
          )}

          {primaryUrl && (
            <span
              aria-hidden="true"
              className="text-slate-400
              group-hover:text-cyan-400
              transition-colors text-xl"
            >

              ↗

            </span>
          )}

        </div>

        {/* PROJECT TITLE */}

        <h3 className="text-xl font-semibold
          text-white group-hover:text-cyan-400
          transition-colors break-words">

          {project.title}

        </h3>

        {/* DESCRIPTION */}

        <p className="text-slate-400
          text-sm leading-relaxed mt-4
          whitespace-pre-line break-words">

          {project.description ||
            "Project description coming soon."}

        </p>

        {/* TECHNOLOGIES */}

        {project.technologies.length > 0 && (
          <div className="flex flex-wrap
            gap-2 mt-5">

            {project.technologies.map(
              (technology) => (

                <span
                  key={technology}
                  className="px-3 py-1
                  rounded-md bg-slate-800/60
                  border border-slate-700
                  text-slate-300 text-xs
                  break-all"
                >

                  {technology}

                </span>

              )
            )}

          </div>
        )}

        {/* PROJECT METADATA */}

        <div className="mt-auto pt-6">

          <div className="flex items-center
            justify-between gap-3">

            <div className="flex items-center
              gap-2 text-sm text-slate-400">

              <span
                className="w-3 h-3 rounded-full"
                style={{
                  backgroundColor:
                    languageColors[
                      project.language
                    ] || "#94A3B8",
                }}
              />

              {project.language || "Other"}

            </div>

            <span className="text-xs
              font-mono text-slate-500">

              {project.source === "github"
                ? "GitHub"
                : "Portfolio Project"}

            </span>

          </div>

          <div className="h-px
            bg-slate-800 my-5"
          />

          {/* GITHUB STATISTICS */}

          {(project.stars != null ||
            project.forks != null) && (

            <div className="flex items-center
              gap-5 text-sm text-slate-400
              font-mono">

              {project.stars != null && (
                <span>★ {project.stars}</span>
              )}

              {project.forks != null && (
                <span>
                  Forks: {project.forks}
                </span>
              )}

            </div>

          )}

          {/* PROJECT LINKS */}

          <div className="flex flex-wrap
            gap-4 mt-5">

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-20
                text-sm font-medium
                text-cyan-400 hover:underline"
              >

                Source Code ↗

              </a>
            )}

            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-20
                text-sm font-medium
                text-violet-400 hover:underline"
              >

                Live Demo ↗

              </a>
            )}

            {!primaryUrl && (
              <span className="text-xs
                text-slate-500">

                Project details only

              </span>
            )}

          </div>

        </div>

      </div>

    </article>
  );
}

export default function Projects() {
  const {
    projects,
    loading,
    githubLoading,
    error,
    githubError,
    visibilityError,
    githubProfileUrl,
    refresh,
    totalProjects,
    featuredProjects,
  } = usePublicProjects();

  const [activeFilter, setActiveFilter] =
    useState("All");

  const languages = [
    ...new Set(
      projects.map(
        (project) =>
          project.language || "Other"
      )
    ),
  ].sort();

  const filters = [
    "All",
    ...(featuredProjects > 0
      ? ["Featured"]
      : []),
    ...languages,
  ];

  const selectedFilter =
    filters.includes(activeFilter)
      ? activeFilter
      : "All";

  const filteredProjects = projects.filter(
    (project) => {
      if (selectedFilter === "All") {
        return true;
      }

      if (selectedFilter === "Featured") {
        return project.featured;
      }

      return (
        (project.language || "Other") ===
        selectedFilter
      );
    }
  );

  const partialError =
    visibilityError || githubError;

  if (loading || error) {
    return (
      <PublicSectionState
        id="projects"
        title="Projects"
        loading={loading}
        error={error}
        onRetry={refresh}
        emptyMessage="No published projects are available."
      />
    );
  }

  return (
    <section
      id="projects"
      className="relative py-24 px-6
      scroll-mt-20 overflow-hidden
      border-t border-slate-800/50"
    >

      {/* BACKGROUND GLOW */}

      <div className="absolute top-1/4 right-0
        w-96 h-96 bg-cyan-500/5
        rounded-full blur-[120px]
        pointer-events-none"
      />

      <div className="relative max-w-7xl
        mx-auto">

        {/* SECTION HEADING */}

        <div className="mb-12">

          <p className="text-cyan-400
            font-mono text-sm
            tracking-widest mb-4">

            03 / PROJECTS

          </p>

          <h2 className="text-4xl md:text-5xl
            font-bold text-white">

            Featured{" "}

            <span className="bg-gradient-to-r
              from-cyan-400 to-violet-500
              bg-clip-text text-transparent">

              Projects.

            </span>

          </h2>

          <div className="w-20 h-1 mt-6
            rounded-full bg-gradient-to-r
            from-cyan-400 to-violet-500"
          />

          <p className="text-slate-400
            text-lg max-w-2xl mt-6
            leading-relaxed">

            Exploring real-world problems through
            software development, data analytics,
            machine learning and intelligent
            applications.

          </p>

        </div>

        {/* PARTIAL FAILURE WARNING */}

        {partialError && (
          <div
            role="alert"
            className="mb-8 p-5 rounded-xl
            border border-amber-400/20
            bg-amber-400/5"
          >

            <p className="text-amber-400
              text-sm">

              {partialError}

            </p>

            <button
              type="button"
              onClick={refresh}
              className="mt-3 text-sm
              text-cyan-400 hover:underline"
            >

              Try Again

            </button>

          </div>
        )}

        {/* GITHUB LOADING STATE */}

        {githubLoading && (
          <div
            role="status"
            className="flex items-center gap-3
            text-slate-400 text-sm mb-8"
          >

            <span className="w-5 h-5
              rounded-full border-2
              border-slate-700
              border-t-cyan-400
              motion-safe:animate-spin"
            />

            Loading GitHub repositories...

          </div>
        )}

        {/* PROJECT STATISTICS */}

        {projects.length > 0 && (
          <div className="flex flex-wrap
            gap-6 mb-8 font-mono text-sm">

            <span className="text-slate-400">

              Projects:{" "}

              <span className="text-cyan-400">
                {totalProjects}
              </span>

            </span>

            {featuredProjects > 0 && (
              <span className="text-slate-400">

                Featured:{" "}

                <span className="text-amber-400">
                  {featuredProjects}
                </span>

              </span>
            )}

          </div>
        )}

        {/* LANGUAGE FILTERS */}

        {projects.length > 0 && (
          <div className="flex flex-wrap
            gap-3 mb-10">

            {filters.map((filter) => (

              <button
                key={filter}
                type="button"
                aria-pressed={
                  selectedFilter === filter
                }
                onClick={() =>
                  setActiveFilter(filter)
                }
                className={`px-4 py-2
                  rounded-lg border text-sm
                  font-medium transition-all
                  duration-300 ${
                    selectedFilter === filter
                      ? "bg-cyan-400 text-black border-cyan-400"
                      : "border-slate-700 text-slate-400 hover:text-cyan-400 hover:border-cyan-400/40"
                  }`}
              >

                {filter}

              </button>

            ))}

          </div>
        )}

        {/* PROJECT GRID */}

        {filteredProjects.length > 0 ? (

          <div className="grid grid-cols-1
            md:grid-cols-2 xl:grid-cols-3
            gap-6">

            {filteredProjects.map(
              (project) => (

                <ProjectCard
                  key={project.id}
                  project={project}
                />

              )
            )}

          </div>

        ) : (

          !githubLoading && (
            <div className="text-center
              p-12 rounded-2xl
              border border-slate-800
              bg-[#0D1424]">

              <p className="text-slate-400">

                {partialError
                  ? "No projects are currently available."
                  : "No published projects are available."}

              </p>

            </div>
          )

        )}

        {/* GITHUB PROFILE BUTTON */}

        {githubProfileUrl && (
          <div className="text-center mt-12">

            <a
              href={githubProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex px-8 py-4
              rounded-lg border
              border-cyan-400/40
              text-cyan-400 font-semibold
              hover:bg-cyan-400
              hover:text-black
              transition-all duration-300"
            >

              View All GitHub Repositories ↗

            </a>

          </div>
        )}

      </div>

    </section>
  );
}
