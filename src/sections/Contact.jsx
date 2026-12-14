
import { useState } from "react";
import { motion } from "motion/react";
import {
  Mail,
  Code2,
  BriefcaseBusiness,
  ArrowUpRight,
  Send,
  Copy,
  Check,
} from "lucide-react";

const EMAIL = "aiml.sk.singh@gmail.com";

const contactLinks = [
  {
    name: "Email",
    value: EMAIL,
    description: "Get in touch directly",
    icon: Mail,
    url: `mailto:${EMAIL}`,
  },
  {
    name: "LinkedIn",
    value: "Shivansh Singh",
    description: "Connect professionally",
    icon: BriefcaseBusiness,
    url: "https://www.linkedin.com/in/shivanshsingh-ai",
  },
  {
    name: "GitHub",
    value: "shivanshsinghai",
    description: "Explore my repositories",
    icon: Code2,
    url: "https://github.com/shivanshsinghai",
  },
];

const initialForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState("");

  // HANDLE FORM INPUT

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setStatus("");
  }

  // COPY EMAIL ADDRESS

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);

      setCopied(true);
      setStatus("");

      setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch {
      setStatus("Unable to copy. Please copy the email manually.");
    }
  }

  // OPEN EMAIL APPLICATION

  function handleSubmit(event) {
    event.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.subject.trim() ||
      !form.message.trim()
    ) {
      setStatus("Please complete all required fields.");
      return;
    }

    const subject = encodeURIComponent(form.subject);

    const body = encodeURIComponent(
      `Hello Shivansh,\n\n` +
      `${form.message}\n\n` +
      `Regards,\n${form.name}\n` +
      `Email: ${form.email}`
    );

    window.location.href =
      `mailto:${EMAIL}?subject=${subject}&body=${body}`;

    setStatus(
      "Your email application should open with your message. Please send it from there."
    );
  }

  const inputStyles =
    "w-full rounded-xl bg-[#080D18] " +
    "border border-slate-700 px-4 py-3.5 " +
    "text-white text-sm placeholder:text-slate-600 " +
    "outline-none focus:border-cyan-400/70 " +
    "focus:ring-2 focus:ring-cyan-400/10 " +
    "transition-all duration-300";

  return (
    <section
      id="contact"
      className="relative py-24 scroll-mt-20
      overflow-hidden border-t border-slate-800/50
      bg-[#050810]"
    >

      {/* BACKGROUND GLOW */}

      <div
        className="absolute bottom-0 left-0
        w-96 h-96 rounded-full bg-cyan-500/5
        blur-[120px] pointer-events-none"
      />

      <div
        className="absolute top-0 right-0
        w-96 h-96 rounded-full bg-violet-500/5
        blur-[120px] pointer-events-none"
      />

      <div className="relative max-w-7xl
        mx-auto px-6 lg:px-8">

        {/* SECTION HEADING */}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-14"
        >

          <p className="font-mono text-sm
            tracking-widest text-cyan-400 mb-4">

            07 / CONTACT

          </p>

          <h2 className="text-4xl md:text-5xl
            font-bold text-white">

            Let's Build{" "}

            <span className="bg-gradient-to-r
              from-cyan-400 to-violet-500
              bg-clip-text text-transparent">

              Something.

            </span>

          </h2>

          <div className="w-20 h-1 mt-6
            rounded-full bg-gradient-to-r
            from-cyan-400 to-violet-500"
          />

          <p className="text-slate-400 text-lg
            max-w-2xl mt-6 leading-relaxed">

            Open to opportunities in Data Science,
            Data Analytics, Artificial Intelligence
            and Machine Learning. Let's connect
            and create something meaningful.

          </p>

        </motion.div>


        {/* CONTACT GRID */}

        <div className="grid grid-cols-1
          lg:grid-cols-2 gap-10">


          {/* LEFT SIDE */}

          <motion.div
            initial={{ opacity: 0, x: -25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >

            {/* AVAILABILITY */}

            <div className="flex items-center gap-3
              p-5 rounded-xl bg-emerald-500/5
              border border-emerald-500/20">

              <span className="relative flex h-3 w-3">

                <span className="absolute inline-flex
                  h-full w-full rounded-full
                  bg-emerald-400 opacity-75 animate-ping"
                />

                <span className="relative inline-flex
                  rounded-full h-3 w-3 bg-emerald-400"
                />

              </span>

              <div>

                <p className="text-emerald-400
                  font-medium text-sm">

                  Open to Work

                </p>

                <p className="text-slate-400
                  text-xs mt-1">

                  Job opportunities, internships
                  and collaborations

                </p>

              </div>

            </div>


            {/* CONTACT CARDS */}

            {contactLinks.map(
              ({ name, value, description, icon: Icon, url }) => (

                <a
                  key={name}
                  href={url}
                  target={name === "Email" ? undefined : "_blank"}
                  rel={name === "Email" ? undefined : "noopener noreferrer"}
                  className="group flex items-center
                  gap-4 p-5 rounded-2xl bg-[#0D1424]
                  border border-slate-800
                  hover:border-cyan-400/40
                  hover:-translate-y-1
                  hover:shadow-[0_0_25px_#22d3ee10]
                  transition-all duration-300"
                >

                  <div className="w-14 h-14 shrink-0
                    rounded-xl bg-cyan-400/10
                    border border-cyan-400/10
                    flex items-center justify-center">

                    <Icon
                      size={24}
                      className="text-cyan-400"
                    />

                  </div>

                  <div className="flex-1 min-w-0">

                    <p className="text-slate-500
                      text-xs font-mono mb-1">

                      {name.toUpperCase()}

                    </p>

                    <h3 className="text-white
                      font-semibold break-all
                      group-hover:text-cyan-400
                      transition-colors">

                      {value}

                    </h3>

                    <p className="text-slate-400
                      text-xs mt-1">

                      {description}

                    </p>

                  </div>

                  <ArrowUpRight
                    size={20}
                    className="shrink-0 text-slate-500
                    group-hover:text-cyan-400
                    group-hover:-translate-y-1
                    group-hover:translate-x-1
                    transition-all"
                  />

                </a>

              )
            )}


            {/* COPY EMAIL BUTTON */}

            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex items-center
              gap-2 px-5 py-3 rounded-lg
              border border-slate-700
              text-slate-300 text-sm
              hover:border-cyan-400/50
              hover:text-cyan-400
              transition-all duration-300"
            >

              {copied ? (
                <Check
                  size={17}
                  className="text-emerald-400"
                />
              ) : (
                <Copy size={17} />
              )}

              {copied ? "Email Copied!" : "Copy Email Address"}

            </button>

          </motion.div>


          {/* RIGHT SIDE - CONTACT FORM */}

          <motion.div
            initial={{ opacity: 0, x: 25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl bg-[#0D1424]
            border border-slate-800 p-6 md:p-8"
          >

            <h3 className="text-2xl
              font-bold text-white mb-2">

              Send Me a Message

            </h3>

            <p className="text-slate-400
              text-sm leading-relaxed mb-8">

              Have an opportunity, project idea
              or something interesting to discuss?
              I'd love to hear from you.

            </p>


            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* NAME AND EMAIL */}

              <div className="grid grid-cols-1
                sm:grid-cols-2 gap-4">

                <div>

                  <label
                    htmlFor="contact-name"
                    className="block text-slate-300
                    text-sm font-medium mb-2"
                  >

                    Your Name

                  </label>

                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className={inputStyles}
                    autoComplete="name"
                    required
                  />

                </div>

                <div>

                  <label
                    htmlFor="contact-email"
                    className="block text-slate-300
                    text-sm font-medium mb-2"
                  >

                    Your Email

                  </label>

                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="john@example.com"
                    className={inputStyles}
                    autoComplete="email"
                    required
                  />

                </div>

              </div>


              {/* SUBJECT */}

              <div>

                <label
                  htmlFor="contact-subject"
                  className="block text-slate-300
                  text-sm font-medium mb-2"
                >

                  Subject

                </label>

                <input
                  id="contact-subject"
                  type="text"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Job opportunity / Collaboration"
                  className={inputStyles}
                  required
                />

              </div>


              {/* MESSAGE */}

              <div>

                <label
                  htmlFor="contact-message"
                  className="block text-slate-300
                  text-sm font-medium mb-2"
                >

                  Message

                </label>

                <textarea
                  id="contact-message"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell me about your opportunity..."
                  rows={6}
                  className={`${inputStyles} resize-y`}
                  required
                />

              </div>


              {/* SUBMIT BUTTON */}

              <button
                type="submit"
                className="group w-full flex
                items-center justify-center gap-3
                px-6 py-4 rounded-xl
                bg-cyan-400 text-[#050810]
                font-semibold hover:bg-cyan-300
                hover:shadow-[0_0_25px_#22d3ee40]
                transition-all duration-300"
              >

                <Send
                  size={18}
                  className="group-hover:translate-x-1
                  group-hover:-translate-y-1
                  transition-transform"
                />

                Send Message

              </button>


              {/* FORM STATUS */}

              {status && (

                <p
                  role="status"
                  className="text-cyan-400
                  text-sm leading-relaxed"
                >

                  {status}

                </p>

              )}

              <p className="text-slate-500
                text-xs text-center">

                Opens your email application.
                No information is stored on this website.

              </p>

            </form>

          </motion.div>

        </div>

      </div>

    </section>
  );
}
