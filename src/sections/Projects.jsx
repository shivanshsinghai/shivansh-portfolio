
import { useState, useEffect } from "react";
import { personalInfo } from "../data/portfolio";

const GITHUB_USERNAME = "shivanshsinghai";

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

function Projects() {

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");


  // FETCH GITHUB REPOSITORIES

  useEffect(() => {

    const controller = new AbortController();

    async function fetchProjects() {

      try {

        const response = await fetch(
          `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated&direction=desc`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(
            "Unable to fetch GitHub repositories."
          );
        }

        const data = await response.json();

        const filteredProjects = data.filter(
          (repo) =>
            !repo.fork &&
            !repo.archived &&
            repo.name.toLowerCase() !==
              GITHUB_USERNAME.toLowerCase()
        );

        setProjects(filteredProjects);

      } catch (err) {

        if (err.name !== "AbortError") {
          setError(err.message);
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    }

    fetchProjects();

    return () => controller.abort();

  }, []);


  // GENERATE LANGUAGE FILTERS

  const languages = [
    "All",
    ...new Set(
      projects.map(
        (project) => project.language || "Other"
      )
    ),
  ];


  // FILTER PROJECTS

  const visibleProjects =
    activeFilter === "All"
      ? projects
      : projects.filter(
          (project) =>
            (project.language || "Other") === activeFilter
        );


  // FORMAT REPOSITORY NAMES

  function formatName(name) {

    return name
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());

  }


  return (

    <section
      id="projects"
      className="relative py-24 scroll-mt-20
      overflow-hidden border-t border-slate-800/50"
    >

      {/* BACKGROUND GLOW */}

      <div className="absolute top-1/4 left-0
        w-96 h-96 bg-violet-600/5 rounded-full
        blur-[120px] pointer-events-none"
      />


      {/* MAIN CONTAINER */}

      <div className="relative max-w-7xl
        mx-auto px-6 lg:px-8">


        {/* SECTION HEADING */}

        <div className="mb-12">

          <p className="text-cyan-400 font-mono
            text-sm tracking-widest mb-4">

            03 / PROJECTS

          </p>

          <h2 className="text-4xl md:text-5xl
            font-bold text-white">

            From Ideas to{" "}

            <span className="bg-gradient-to-r
              from-cyan-400 to-violet-500
              bg-clip-text text-transparent">

              Reality.

            </span>

          </h2>

          <div className="w-20 h-1 mt-6
            rounded-full bg-gradient-to-r
            from-cyan-400 to-violet-500"
          />

          <p className="text-slate-400 text-lg
            max-w-2xl mt-6 leading-relaxed">

            A collection of projects showcasing my
            programming, analytical and
            problem-solving abilities.

          </p>

        </div>


        {/* LOADING STATE */}

        {loading && (

          <div
            className="text-center py-16"
            role="status"
          >

            <div className="w-10 h-10 mx-auto
              border-2 border-slate-700
              border-t-cyan-400 rounded-full
              motion-safe:animate-spin"
            />

            <p className="text-slate-400
              font-mono mt-5">

              Fetching repositories from GitHub...

            </p>

          </div>

        )}


        {/* ERROR STATE */}

        {error && (

          <div className="p-8 rounded-xl
            bg-[#0D1424] border border-red-500/20
            text-center">

            <p className="text-red-400">
              {error}
            </p>

            <a
              href={personalInfo.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-4
              text-cyan-400 hover:underline"
            >

              View repositories directly on GitHub ↗

            </a>

          </div>

        )}


        {/* PROJECTS CONTENT */}

        {!loading && !error && (

          <>

            {/* REPOSITORY COUNT */}

            <p className="text-slate-500
              text-sm font-mono mb-6">

              {projects.length} public repositories

            </p>


            {/* LANGUAGE FILTERS */}

            <div className="flex flex-wrap
              gap-3 mb-10">

              {languages.map((language) => (

                <button
                  key={language}
                  type="button"
                  onClick={() =>
                    setActiveFilter(language)
                  }
                  aria-pressed={
                    activeFilter === language
                  }
                  className={`px-5 py-2.5
                    rounded-lg text-sm font-medium
                    cursor-pointer transition-all
                    duration-300 ${
                      activeFilter === language
                        ? "bg-cyan-400 text-black"
                        : "bg-[#0D1424] text-slate-400 border border-slate-700 hover:border-cyan-400/50 hover:text-cyan-400"
                    }`}
                >

                  {language === "All"
                    ? "All Projects"
                    : language}

                </button>

              ))}

            </div>


            {/* EMPTY STATE */}

            {visibleProjects.length === 0 && (

              <p className="text-slate-400 py-10
                text-center">

                No projects found.

              </p>

            )}


            {/* PROJECT CARDS */}

            <div className="grid grid-cols-1
              md:grid-cols-2 xl:grid-cols-3 gap-6">

              {visibleProjects.map((project) => (

                <article
                  key={project.id}
                  className="group relative flex flex-col
                  p-7 rounded-2xl bg-[#0D1424]
                  border border-slate-800
                  hover:border-cyan-400/60
                  hover:-translate-y-2
                  hover:shadow-[0_0_30px_#00e5ff20]
                  transition-all duration-300
                  cursor-pointer"
                >


                  {/* CARD HEADER */}

                  <div className="flex items-center
                    justify-between mb-6">

                    <div className="w-14 h-14
                      rounded-xl bg-cyan-400/10
                      text-cyan-400 flex items-center
                      justify-center font-mono
                      text-xl font-bold"
                      aria-hidden="true"
                    >

                      {"</>"}

                    </div>

                    <span
                      aria-hidden="true"
                      className="text-slate-400
                      group-hover:text-cyan-400
                      group-hover:translate-x-1
                      group-hover:-translate-y-1
                      transition-all duration-300
                      text-xl"
                    >

                      ↗

                    </span>

                  </div>


                  {/* CLICKABLE PROJECT NAME */}

                  <h3 className="text-xl font-semibold
                    text-white mb-4 break-words
                    group-hover:text-cyan-400
                    transition-colors">

                    <a
                      href={project.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View ${formatName(project.name)} on GitHub`}
                      className="after:absolute
                      after:inset-0 after:z-10
                      after:rounded-2xl
                      focus-visible:after:outline-2
                      focus-visible:after:outline-cyan-400"
                    >

                      {formatName(project.name)}

                    </a>

                  </h3>


                  {/* PROJECT DESCRIPTION */}

                  <p className="text-slate-400
                    text-sm leading-relaxed mb-6">

                    {project.description ||
                      "Explore the repository for source code and project documentation."}

                  </p>


                  {/* GITHUB TOPICS */}

                  {project.topics?.length > 0 && (

                    <div className="flex flex-wrap
                      gap-2 mb-6">

                      {project.topics.slice(0, 5).map(
                        (topic) => (

                          <span
                            key={topic}
                            className="px-3 py-1
                            rounded-md text-xs
                            bg-cyan-400/5
                            border border-cyan-400/15
                            text-cyan-400"
                          >

                            {topic}

                          </span>

                        )
                      )}

                    </div>

                  )}


                  {/* PROGRAMMING LANGUAGE */}

                  <div className="flex items-center
                    gap-2 text-sm text-slate-300
                    mt-auto">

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


                  {/* DIVIDER */}

                  <div className="h-px
                    bg-slate-800 my-5"
                  />


                  {/* REPOSITORY STATISTICS */}

                  <div className="flex items-center
                    gap-5 text-sm text-slate-400
                    font-mono">

                    <span>
                      ★ {project.stargazers_count}
                    </span>

                    <span>
                      Forks: {project.forks_count}
                    </span>

                  </div>


                  {/* PROJECT LINKS */}

                  <div className="flex flex-wrap
                    gap-4 mt-6">

                    <a
                      href={project.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative z-20
                      text-sm font-medium
                      text-cyan-400 hover:underline"
                    >

                      Source Code ↗

                    </a>

                    {project.homepage &&
                      /^https?:\/\//i.test(project.homepage) && (

                      <a
                        href={project.homepage}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative z-20
                        text-sm font-medium
                        text-violet-400 hover:underline"
                      >

                        Live Demo ↗

                      </a>

                    )}

                  </div>

                </article>

              ))}

            </div>

          </>

        )}


        {/* GITHUB PROFILE BUTTON */}

        <div className="text-center mt-12">

          <a
            href={personalInfo.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex px-8 py-4
            rounded-lg border border-cyan-400/40
            text-cyan-400 font-semibold
            hover:bg-cyan-400 hover:text-black
            transition-all duration-300"
          >

            View All GitHub Repositories ↗

          </a>

        </div>

      </div>

    </section>

  );

}

export default Projects;
