
import {
    UserRound,
    Briefcase,
    FileText,
    Link as LinkIcon,
    Image,
    Globe,
} from "lucide-react";

import FormField from "../components/common/FormField";
import FormActions from "../components/common/FormActions";
import OperationFeedback from "../components/common/OperationFeedback";


// ============================================================
// PROFILE FORM CONFIGURATION
// ============================================================

const SECTIONS = [
    {
        title: "Personal information",
        icon: UserRound,
        fields: [
            {
                name: "full_name",
                label: "Full name",
                required: true,
                autoComplete: "name",
            },
            {
                name: "short_name",
                label: "Short name",
                required: true,
                placeholder: "SS",
            },
            {
                name: "location",
                label: "Location",
                placeholder: "Bengaluru, India",
            },
            {
                name: "availability",
                label: "Availability",
                placeholder: "Open to Opportunities",
            },
        ],
    },
    {
        title: "Professional information",
        icon: Briefcase,
        fields: [
            {
                name: "title",
                label: "Professional title",
                required: true,
                fullWidth: true,
            },
            {
                name: "tagline",
                label: "Tagline",
                type: "textarea",
                rows: 2,
                fullWidth: true,
            },
            {
                name: "roles",
                label: "Professional roles",
                type: "textarea",
                rows: 4,
                helpText: "Enter one professional role per line.",
                fullWidth: true,
            },
        ],
    },
    {
        title: "About and interests",
        icon: FileText,
        fields: [
            {
                name: "about",
                label: "About me",
                type: "textarea",
                rows: 8,
                helpText: "Separate paragraphs using a blank line.",
                fullWidth: true,
            },
            {
                name: "interests",
                label: "Interests",
                type: "textarea",
                rows: 4,
                helpText: "Enter one interest per line.",
                fullWidth: true,
            },
        ],
    },
    {
        title: "Social and contact links",
        icon: LinkIcon,
        fields: [
            {
                name: "email",
                label: "Email address",
                type: "email",
                autoComplete: "email",
                helpText: "This is portfolio contact information, not your admin login.",
            },
            {
                name: "github_username",
                label: "GitHub username",
                placeholder: "Your GitHub username",
            },
            {
                name: "github_url",
                label: "GitHub profile URL",
                type: "url",
                placeholder: "https://github.com/username",
            },
            {
                name: "linkedin_url",
                label: "LinkedIn profile URL",
                type: "url",
                placeholder: "https://www.linkedin.com/in/username",
            },
        ],
    },
    {
        title: "Profile image and resume",
        icon: Image,
        fields: [
            {
                name: "profile_image_url",
                label: "Profile image URL",
                placeholder: "/images/profile.webp",
                helpText: "Use an HTTP(S) URL or an approved public asset path.",
                fullWidth: true,
            },
            {
                name: "resume_url",
                label: "Resume URL",
                placeholder: "/documents/resume.pdf",
                helpText: "Use an HTTP(S) URL or an approved public asset path.",
                fullWidth: true,
            },
        ],
    },
    {
        title: "Publication settings",
        icon: Globe,
        fields: [
            {
                name: "is_published",
                label: "Publish profile",
                type: "checkbox",
                helpText: "Controls database publication status. The current static portfolio is not yet synchronized.",
                fullWidth: true,
            },
        ],
    },
];


// ============================================================
// PROFILE FORM COMPONENT
// ============================================================

export default function ProfileForm({
    values,
    fieldErrors = {},
    onChange,
    onSubmit,
    onReset,
    submitting = false,
    disabled = false,
    dirty = false,
}) {

    const busy = submitting || disabled;

    return (

        <form
            onSubmit={onSubmit}
            noValidate
            aria-busy={submitting}
            className="space-y-6"
        >

            {dirty && (

                <OperationFeedback
                    type="warning"
                    title="Unsaved changes"
                    message="Save your changes before leaving this page."
                />

            )}

            {fieldErrors._form && (

                <OperationFeedback
                    type="error"
                    title="Unable to save profile"
                    message={fieldErrors._form}
                />

            )}

            {SECTIONS.map((section) => {

                const Icon = section.icon;

                return (

                    <section
                        key={section.title}
                        className="
                            rounded-2xl border border-slate-800
                            bg-[#0D1424] p-5 sm:p-6
                        "
                    >

                        <div className="
                            mb-6 flex items-center gap-3
                            border-b border-slate-800 pb-4
                        ">

                            <div className="
                                flex h-10 w-10 shrink-0
                                items-center justify-center
                                rounded-xl bg-cyan-500/10
                                text-cyan-400
                            ">

                                <Icon
                                    size={20}
                                    aria-hidden="true"
                                />

                            </div>

                            <h2 className="
                                text-base font-semibold
                                text-white
                            ">

                                {section.title}

                            </h2>

                        </div>

                        <div className="
                            grid grid-cols-1 gap-5
                            md:grid-cols-2
                        ">

                            {section.fields.map((field) => {

                                const {
                                    fullWidth,
                                    ...fieldProps
                                } = field;

                                return (

                                    <div
                                        key={field.name}
                                        className={
                                            fullWidth
                                                ? "md:col-span-2"
                                                : ""
                                        }
                                    >

                                        <FormField
                                            {...fieldProps}
                                            value={values[field.name]}
                                            error={fieldErrors[field.name]}
                                            onChange={onChange}
                                            disabled={busy}
                                        />

                                    </div>

                                );

                            })}

                        </div>

                    </section>

                );

            })}

            <div className="
                rounded-2xl border border-slate-800
                bg-[#0D1424] p-5
            ">

                <p className="mb-4 text-xs text-slate-400">

                    {dirty
                        ? "You have unsaved profile changes."
                        : "No unsaved changes."}

                </p>

                <FormActions
                    onCancel={
                        dirty && !busy
                            ? onReset
                            : undefined
                    }
                    cancelLabel="Reset changes"
                    submitLabel="Save profile"
                    submittingLabel="Saving profile..."
                    submitting={submitting}
                    disabled={disabled || !dirty}
                />

            </div>

        </form>

    );
}
