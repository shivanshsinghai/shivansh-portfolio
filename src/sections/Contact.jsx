import usePublicSettings from "../hooks/usePublicSettings";
import { useEffect, useRef, useState } from "react";
import {
  Mail,
  Code2,
  BriefcaseBusiness,
  ArrowUpRight,
  Send,
  Copy,
  Check,
  MapPin,
} from "lucide-react";

import { submitContactMessage } from "../services/public/contactService";
import usePublicProfile from "../hooks/usePublicProfile";
import PublicSectionState from "../components/PublicSectionState";

const initialForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const inputClass =
  "w-full px-4 py-3 rounded-lg bg-[#080E1B] " +
  "border border-slate-800 text-white " +
  "placeholder:text-slate-600 outline-none " +
  "focus:border-cyan-400/60 transition-colors";

export default function Contact() {
  const contactEnabled = usePublicSettings()?.contact_enabled === true;
  const {
    personalInfo,
    loading,
    error,
    refresh,
  } = usePublicProfile();

  const [form, setForm] = useState(initialForm);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const submitLock = useRef(false);
const copyTimer = useRef(null);

useEffect(() => {
    return () => {
        clearTimeout(copyTimer.current);
    };
}, []);

  const email = personalInfo?.email?.trim() || "";

  const validEmail =
    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(
      email
    );

  const contactLinks = [
    {
      name: "Email",
      value: email,
      description: "Get in touch directly",
      icon: Mail,
      url: validEmail ? `mailto:${email}` : null,
      external: false,
    },
    {
      name: "LinkedIn",
      value: personalInfo?.name || "LinkedIn",
      description: "Connect professionally",
      icon: BriefcaseBusiness,
      url: personalInfo?.linkedin,
      external: true,
    },
    {
      name: "GitHub",
      value:
        personalInfo?.githubUsername || "GitHub",
      description: "Explore my repositories",
      icon: Code2,
      url: personalInfo?.github,
      external: true,
    },
  ].filter((link) => Boolean(link.url));

  // HANDLE FORM INPUT

  function handleChange(event) {
    if (submitLock.current) return;
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setStatus("");
    setSubmissionError("");
  }

  // COPY EMAIL ADDRESS

async function copyEmail() {
    if (!validEmail) return;

    clearTimeout(copyTimer.current);
    setCopyError("");

    try {
        await navigator.clipboard.writeText(email);

        clearTimeout(copyTimer.current);
        setCopied(true);

        copyTimer.current = setTimeout(() => {
            setCopied(false);
        }, 2500);

    } catch {
        setCopied(false);
        setCopyError(
            "Unable to copy. Please copy the email manually."
        );
    }
}
  // SUBMIT CONTACT MESSAGE

  async function handleSubmit(event) {
    event.preventDefault();
    if (!contactEnabled) return;
    if (submitLock.current) return;

    submitLock.current = true;
    setSubmitting(true);
    setStatus("");
    setSubmissionError("");

    try {
      await submitContactMessage(form);
      setForm(initialForm);
      setStatus("Message sent successfully. Thank you for getting in touch!");
    } catch (error) {
      setSubmissionError(error.message || "Unable to confirm submission.");
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  }

  // PROFILE LOADING AND ERROR STATES

  if (loading || error || !personalInfo) {
    return (
      <PublicSectionState
        id="contact"
        title="Contact"
        loading={loading}
        error={error}
        onRetry={refresh}
        emptyMessage="Contact information is currently unavailable."
      />
    );
  }

  return (
    <section
      id="contact"
      className="relative py-24 px-6
      scroll-mt-20 overflow-hidden
      border-t border-slate-800/50"
    >

      {/* BACKGROUND GLOW */}

      <div className="absolute top-1/4 left-0
        w-96 h-96 bg-cyan-500/5
        rounded-full blur-[120px]
        pointer-events-none"
      />

      <div className="absolute bottom-0 right-0
        w-96 h-96 bg-violet-500/5
        rounded-full blur-[120px]
        pointer-events-none"
      />

      <div className="relative max-w-7xl mx-auto">

        {/* SECTION HEADING */}

        <div className="mb-14">

          <p className="text-cyan-400
            font-mono text-sm
            tracking-widest mb-4">

            07 / CONTACT

          </p>

          <h2 className="text-4xl md:text-5xl
            font-bold text-white">

            Let's{" "}

            <span className="bg-gradient-to-r
              from-cyan-400 to-violet-500
              bg-clip-text text-transparent">

              Connect.

            </span>

          </h2>

          <div className="w-20 h-1 mt-6
            rounded-full bg-gradient-to-r
            from-cyan-400 to-violet-500"
          />

          <p className="text-slate-400
            text-lg leading-relaxed
            max-w-2xl mt-6">

            Have a project, an opportunity,
            or an idea to discuss?
            Feel free to get in touch.

          </p>

        </div>

        <div className="grid lg:grid-cols-2
          gap-10 lg:gap-14">

          {/* CONTACT INFORMATION */}

          <div>

            <h3 className="text-2xl
              font-semibold text-white mb-6">

              Get in Touch

            </h3>

            {/* LOCATION */}

            {personalInfo.location && (
              <div className="flex items-center
                gap-3 text-slate-400 mb-5">

                <MapPin
                  size={19}
                  className="text-cyan-400"
                  aria-hidden="true"
                />

                {personalInfo.location}

              </div>
            )}

            {/* AVAILABILITY */}

            {personalInfo.availability && (
              <div className="inline-flex
                items-center gap-3 mb-8
                px-4 py-3 rounded-lg
                border border-cyan-400/20
                bg-cyan-400/5">

                <span className="w-2 h-2
                  rounded-full bg-cyan-400"
                />

                <span className="text-cyan-400
                  text-sm font-medium">

                  {personalInfo.availability}

                </span>

              </div>
            )}

            {/* CONTACT CARDS */}

            <div className="space-y-4">

              {contactLinks.map((link) => {
                const Icon = link.icon;

                return (
                  <div
                    key={link.name}
                    className="group flex items-center
                    gap-3 p-5 rounded-xl
                    bg-[#0D1424]
                    border border-slate-800
                    hover:border-cyan-400/40
                    transition-all duration-300"
                  >

                    <a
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
                      className="flex flex-1 min-w-0
                      items-center gap-4"
                    >

                      <div className="w-12 h-12
                        shrink-0 rounded-xl
                        bg-cyan-400/10
                        text-cyan-400
                        flex items-center
                        justify-center">

                        <Icon size={22} />

                      </div>

                      <div className="flex-1 min-w-0">

                        <h4 className="text-white
                          font-semibold">

                          {link.name}

                        </h4>

                        <p className="text-cyan-400
                          text-sm mt-1 break-all">

                          {link.value}

                        </p>

                        <p className="text-slate-500
                          text-xs mt-1">

                          {link.description}

                        </p>

                      </div>

                      <ArrowUpRight
                        size={18}
                        className="text-slate-500
                        shrink-0
                        group-hover:text-cyan-400"
                        aria-hidden="true"
                      />

                    </a>

                    {link.name === "Email" && (
                      <button
                        type="button"
                        onClick={copyEmail}
                        aria-label="Copy email address"
                        title="Copy email address"
                        className="p-3 rounded-lg
                        border border-slate-700
                        text-slate-400
                        hover:text-cyan-400
                        hover:border-cyan-400/40
                        transition-colors"
                      >

                        {copied
                          ? <Check size={17} />
                          : <Copy size={17} />}

                      </button>
                    )}

                  </div>
                );
              })}

              <p role="status" className="text-slate-400 text-sm">
                {copyError || (copied ? "Email address copied." : "")}
              </p>

              {contactLinks.length === 0 && (
                <p className="text-slate-400
                  p-6 rounded-xl
                  border border-slate-800">

                  Contact links are currently
                  unavailable.

                </p>
              )}

            </div>

          </div>

          {/* CONTACT FORM */}

          <div className="p-6 md:p-8
            rounded-2xl bg-[#0D1424]
            border border-slate-800">

            <h3 className="text-2xl
              font-semibold text-white">

              Send a Message

            </h3>

            <p className="text-slate-400
              text-sm mt-3 mb-8">

              {contactEnabled ? "Send a message directly using the form below." : "Contact submissions are currently unavailable."}

            </p>


              {contactEnabled && (
              <form
                onSubmit={handleSubmit}
                aria-busy={submitting}
                className="space-y-5"
              >

                <div className="grid
                  sm:grid-cols-2 gap-5">

                  <div>

                    <label
                      htmlFor="contact-name"
                      className="block text-sm
                      text-slate-300 mb-2"
                    >

                      Your Name

                    </label>

                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={form.name}
                      onChange={handleChange}
                      disabled={submitting}
                      placeholder="John Doe"
                      maxLength={100}
                      required
                      className={inputClass}
                    />

                  </div>

                  <div>

                    <label
                      htmlFor="contact-email"
                      className="block text-sm
                      text-slate-300 mb-2"
                    >

                      Your Email

                    </label>

                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={handleChange}
                      disabled={submitting}
                      placeholder="you@example.com"
                      maxLength={254}
                      required
                      className={inputClass}
                    />

                  </div>

                </div>

                <div>

                  <label
                    htmlFor="contact-subject"
                    className="block text-sm
                    text-slate-300 mb-2"
                  >

                    Subject

                  </label>

                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={form.subject}
                    onChange={handleChange}
                    disabled={submitting}
                    placeholder="Project opportunity"
                    maxLength={200}
                    className={inputClass}
                  />

                </div>

                <div>

                  <label
                    htmlFor="contact-message"
                    className="block text-sm
                    text-slate-300 mb-2"
                  >

                    Message

                  </label>

                  <textarea
                    id="contact-message"
                    name="message"
                    rows={6}
                    value={form.message}
                    onChange={handleChange}
                    disabled={submitting}
                    placeholder="Tell me about your idea..."
                    maxLength={5000}
                    required
                    className={`${inputClass} resize-y`}
                  />

                </div>

                <button
                  aria-busy={submitting}
                  disabled={submitting}
                  className="w-full flex
                  items-center justify-center
                  gap-3 px-6 py-4 rounded-lg
                  bg-cyan-400 text-black
                  font-semibold
                  hover:bg-cyan-300
                  transition-all duration-300"
                >

                  {submitting ? "Sending..." : "Send Message"}

                  <Send size={18} />

                </button>

                <p className="text-slate-500
                  text-xs text-center">

                  Your message will be stored securely for review by the site administrator.

                </p>

              </form>
              )}

            {submissionError && (
              <p role="alert" className="text-red-400 text-sm mt-4">
                {submissionError}
              </p>
            )}

            <p
              role="status"
              aria-live="polite"
              className="text-cyan-400
              text-sm mt-4"
            >

              {status}

            </p>

          </div>

        </div>

      </div>

    </section>
  );
}
