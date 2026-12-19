
const STATUS_CONFIG = {

    published: {
        label: "Published",
        style: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    },

    draft: {
        label: "Draft",
        style: "border-amber-500/20 bg-amber-500/10 text-amber-400",
    },

    active: {
        label: "Active",
        style: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    },

    inactive: {
        label: "Inactive",
        style: "border-slate-700 bg-slate-800 text-slate-400",
    },

    featured: {
        label: "Featured",
        style: "border-violet-500/20 bg-violet-500/10 text-violet-400",
    },

    ongoing: {
        label: "Ongoing",
        style: "border-blue-500/20 bg-blue-500/10 text-blue-400",
    },

    completed: {
        label: "Completed",
        style: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    },

    learning: {
        label: "Learning",
        style: "border-cyan-500/20 bg-cyan-500/10 text-cyan-400",
    },

    hidden: {
        label: "Hidden",
        style: "border-slate-700 bg-slate-800 text-slate-400",
    },

    github: {
        label: "GitHub",
        style: "border-slate-700 bg-slate-800 text-slate-300",
    },

    manual: {
        label: "Manual",
        style: "border-blue-500/20 bg-blue-500/10 text-blue-400",
    },

    unread: {
        label: "Unread",
        style: "border-cyan-500/20 bg-cyan-500/10 text-cyan-400",
    },

    read: {
        label: "Read",
        style: "border-slate-700 bg-slate-800 text-slate-400",
    },

    replied: {
        label: "Replied",
        style: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    },

    archived: {
        label: "Archived",
        style: "border-slate-700 bg-slate-800 text-slate-400",
    },
};

export default function StatusBadge({
    status,
    label,
}) {

    const normalized =
        typeof status === "boolean"
            ? status ? "published" : "draft"
            : String(status ?? "").trim().toLowerCase();

    const config = Object.hasOwn(STATUS_CONFIG, normalized)
        ? STATUS_CONFIG[normalized]
        : {
            label: normalized || "Unknown",
            style: "border-slate-700 bg-slate-800 text-slate-400",
        };

    return (
        <span
            className={`
                inline-flex items-center gap-1.5
                rounded-full border px-2.5 py-1
                text-xs font-medium
                ${config.style}
            `}
        >

            <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-current"
            />

            {label ?? config.label}

        </span>
    );
}
