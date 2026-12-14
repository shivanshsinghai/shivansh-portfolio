
import { certifications } from "../data/certifications";

const LINKEDIN_URL =
  "https://www.linkedin.com/in/shivanshsingh-ai/details/certifications/";

function Certifications() {
  return (
    <section
      id="certifications"
      className="relative py-24 scroll-mt-20
      overflow-hidden border-t border-slate-800/50"
    >

      {/* BACKGROUND GLOW */}

      <div className="absolute top-1/4 left-0
        w-96 h-96 bg-cyan-500/5 rounded-full
        blur-[120px] pointer-events-none"
      />

      <div className="relative max-w-7xl
        mx-auto px-6 lg:px-8">

        {/* SECTION HEADING */}

        <div className="mb-14">

          <p className="text-cyan-400 font-mono
            text-sm tracking-widest mb-4">

            05 / CERTIFICATIONS

          </p>

          <h2 className="text-4xl md:text-5xl
            font-bold text-white">

            Professional{" "}

            <span className="bg-gradient-to-r
              from-cyan-400 to-violet-500
              bg-clip-text text-transparent">

              Credentials.

            </span>

          </h2>

          <div className="w-20 h-1 mt-6
            rounded-full bg-gradient-to-r
            from-cyan-400 to-violet-500"
          />

          <p className="text-slate-400 text-lg
            max-w-2xl mt-6 leading-relaxed">

            Professional certifications reflecting
            my commitment to continuous learning
            and technical development.

          </p>

        </div>


        {/* CERTIFICATION CARDS */}

        <div className="grid grid-cols-1
          md:grid-cols-2 xl:grid-cols-3 gap-6">

          {certifications.map((certificate, index) => (

            <a
              key={certificate.id}
              href={certificate.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${certificate.title} certificate`}
              className="group relative flex flex-col
              p-7 rounded-2xl bg-[#0D1424]
              border border-slate-800
              hover:border-cyan-400/50
              hover:-translate-y-2
              hover:shadow-[0_0_30px_#22d3ee20]
              transition-all duration-300
              cursor-pointer
              focus-visible:outline-2
              focus-visible:outline-cyan-400"
            >

              {/* CARD HEADER */}

              <div className="flex items-center
                justify-between mb-6">

                <div className="w-14 h-14
                  rounded-xl bg-cyan-400/10
                  text-cyan-400 flex items-center
                  justify-center font-bold text-xl">

                  IBM

                </div>

                <span className="text-slate-400
                  group-hover:text-cyan-400
                  group-hover:translate-x-1
                  group-hover:-translate-y-1
                  transition-all duration-300
                  text-xl"
                  aria-hidden="true">

                  ↗

                </span>

              </div>


              {/* CERTIFICATE NUMBER */}

              <p className="text-slate-500
                font-mono text-xs mb-4">

                CERT / {String(index + 1).padStart(2, "0")}

              </p>


              {/* CERTIFICATION TITLE */}

              <h3 className="text-xl
                font-semibold text-white
                leading-relaxed mb-3
                group-hover:text-cyan-400
                transition-colors">

                {certificate.title}

              </h3>


              {/* ISSUING ORGANIZATION */}

              <p className="text-cyan-400
                font-medium mb-3">

                {certificate.issuer} · {certificate.platform}

              </p>


              {/* DATE AND DURATION */}

              <div className="flex flex-wrap
                gap-4 text-slate-400
                text-xs font-mono mb-5">

                <span>
                  {certificate.date}
                </span>

                <span>
                  {certificate.duration}
                </span>

              </div>


              {/* DESCRIPTION */}

              <p className="text-slate-400
                text-sm leading-relaxed mb-6">

                {certificate.description}

              </p>


              {/* SKILL TAGS */}

              <div className="flex flex-wrap
                gap-2 mb-6">

                {certificate.skills.map((skill) => (

                  <span
                    key={skill}
                    className="px-3 py-1
                    rounded-md bg-slate-800/70
                    border border-slate-700
                    text-slate-300 text-xs"
                  >

                    {skill}

                  </span>

                ))}

              </div>


              {/* CREDENTIAL DETAILS */}

              <div className="mt-auto pt-5
                border-t border-slate-800">

                <p className="text-xs
                  text-slate-500 font-mono
                  break-all mb-4">

                  ID: {certificate.credentialId}

                </p>

                <div className="flex items-center
                  justify-between">

                  <span className="text-cyan-400
                    text-sm font-medium
                    group-hover:text-cyan-300">

                    View Credential ↗

                  </span>

                  <span className="text-emerald-400
                    text-xs font-mono">

                    Coursera

                  </span>

                </div>

              </div>

            </a>

          ))}

        </div>


        {/* LINKEDIN BUTTON */}

        <div className="text-center mt-12">

          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex px-8 py-4
            rounded-lg border border-cyan-400/40
            text-cyan-400 font-semibold
            hover:bg-cyan-400 hover:text-black
            transition-all duration-300"
          >

            View All Certifications on LinkedIn ↗

          </a>

        </div>

      </div>

    </section>
  );
}

export default Certifications;
