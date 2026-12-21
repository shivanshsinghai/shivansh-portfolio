
import usePublicPortfolio from "../hooks/usePublicPortfolio";
import usePublicProfile from "../hooks/usePublicProfile";
import PublicSectionState from "../components/PublicSectionState";
import { getSafeUrl } from "../utils/cmsValidation";

function formatIssueDate(value) {
  if (!value) return "";

  const date = new Date(`${value}T00:00:00Z`);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getLinkedInCertificationsUrl(value) {
  if (!value) return null;

  try {
    const url = new URL(value);

    if (
      url.protocol !== "https:" ||
      !["linkedin.com", "www.linkedin.com"].includes(
        url.hostname
      )
    ) {
      return null;
    }

    const match = url.pathname.match(
      /^\/in\/([^/]+)\/?$/
    );

    if (!match) return null;

    return `https://www.linkedin.com/in/${match[1]}/details/certifications/`;
  } catch {
    return null;
  }
}

function CertificationCard({ certificate }) {
  const credentialUrl = getSafeUrl(
    certificate.credential_url
  );

  const Card = credentialUrl ? "a" : "article";

  const linkProps = credentialUrl
    ? {
        href: credentialUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": `View ${certificate.title} certificate`,
      }
    : {};

  const issueDate = formatIssueDate(
    certificate.issued_date
  );

  const skills = Array.isArray(certificate.skills)
    ? [...new Set(certificate.skills)].filter(Boolean)
    : [];

  const issuer = typeof certificate.issuer === "string" ? certificate.issuer.trim() || "Unknown Issuer" : "Unknown Issuer";

  const issuerLabel =
    issuer.length <= 4
      ? issuer.toUpperCase()
      : issuer
          .split(/\s+/)
          .map((word) => word[0])
          .join("")
          .slice(0, 4)
          .toUpperCase();

  return (
    <Card
      {...linkProps}
      className={`group relative flex flex-col
      p-7 rounded-2xl bg-[#0D1424]
      border border-slate-800
      hover:border-cyan-400/50
      hover:-translate-y-2
      hover:shadow-[0_0_30px_#22d3ee20]
      transition-all duration-300
      focus-visible:outline-2
      focus-visible:outline-cyan-400
      ${credentialUrl ? "cursor-pointer" : ""}`}
    >

      {/* CARD HEADER */}

      <div className="flex items-center
        justify-between mb-6">

        <div
          title={certificate.issuer}
          className="w-14 h-14
          rounded-xl bg-cyan-400/10
          text-cyan-400 flex items-center
          justify-center font-bold text-xl"
        >

          {issuerLabel}

        </div>

        {credentialUrl && (
          <span
            className="text-slate-400
            group-hover:text-cyan-400
            group-hover:translate-x-1
            group-hover:-translate-y-1
            transition-all duration-300
            text-xl"
            aria-hidden="true"
          >

            ↗

          </span>
        )}

      </div>

      {/* CERTIFICATION TITLE */}

      <h3 className="text-xl font-semibold
        text-white leading-snug
        group-hover:text-cyan-400
        transition-colors">

        {certificate.title}

      </h3>

      {/* ISSUER AND PLATFORM */}

      <p className="text-cyan-400
        font-medium mt-3">

        {certificate.issuer}

        {certificate.platform &&
          ` • ${certificate.platform}`}

      </p>

      {/* ISSUE DATE AND DURATION */}

      {(issueDate ||
        certificate.duration_hours != null) && (

        <div className="flex flex-wrap gap-3
          mt-4 text-xs font-mono
          text-slate-400">

          {issueDate && (
            <span className="px-3 py-1
              rounded-md bg-slate-800/60
              border border-slate-700">

              {issueDate}

            </span>
          )}

          {certificate.duration_hours != null && (
            <span className="px-3 py-1
              rounded-md bg-slate-800/60
              border border-slate-700">

              {certificate.duration_hours}{" "}
              {certificate.duration_hours === 1
                ? "Hour"
                : "Hours"}

            </span>
          )}

        </div>

      )}

      {/* DESCRIPTION */}

      {certificate.description && (
        <p className="text-slate-400
          text-sm leading-relaxed mt-5
          whitespace-pre-line">

          {certificate.description}

        </p>
      )}

      {/* ASSOCIATED SKILLS */}

      {skills.length > 0 && (
        <div className="flex flex-wrap
          gap-2 mt-5 mb-6">

          {skills.map((skill) => (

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
      )}

      {/* CREDENTIAL DETAILS */}

      <div className="mt-auto pt-5">

        <div className="border-t
          border-slate-800 pt-5">

          {certificate.credential_id && (
            <p className="text-xs
              text-slate-500 font-mono
              break-all mb-4">

              ID: {certificate.credential_id}

            </p>
          )}

          <div className="flex items-center
            justify-between gap-3">

            {credentialUrl ? (

              <span className="text-cyan-400
                text-sm font-medium
                group-hover:text-cyan-300">

                View Credential ↗

              </span>

            ) : (

              <span className="text-slate-500
                text-xs">

                Credential link unavailable

              </span>

            )}

            {certificate.platform && (
              <span className="text-emerald-400
                text-xs font-mono">

                {certificate.platform}

              </span>
            )}

          </div>

        </div>

      </div>

    </Card>
  );
}

function Certifications() {
  const {
    data,
    loading,
    errors,
    error,
    refresh,
  } = usePublicPortfolio();

  const { personalInfo } = usePublicProfile();

  const certifications = data.certifications ?? [];

  const sectionError =
    errors.certifications ?? error;

  const linkedInUrl =
    getLinkedInCertificationsUrl(
      personalInfo?.linkedin
    );

  if (
    loading ||
    sectionError ||
    certifications.length === 0
  ) {
    return (
      <PublicSectionState
        id="certifications"
        title="Professional Certifications"
        loading={loading}
        error={sectionError}
        onRetry={refresh}
        emptyMessage="No published certifications are available."
      />
    );
  }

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

        {/* DYNAMIC CERTIFICATION CARDS */}

        <div className="grid grid-cols-1
          md:grid-cols-2 xl:grid-cols-3 gap-6">

          {certifications.map((certificate) => (

            <CertificationCard
              key={certificate.id}
              certificate={certificate}
            />

          ))}

        </div>

        {/* DYNAMIC LINKEDIN BUTTON */}

        {linkedInUrl && (
          <div className="text-center mt-12">

            <a
              href={linkedInUrl}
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
        )}

      </div>

    </section>
  );
}

export default Certifications;
