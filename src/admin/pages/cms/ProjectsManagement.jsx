import { useEffect, useRef, useState } from "react";

import {
    FolderKanban,
    Globe,
    FileText,
    RefreshCw,
    Plus,
    ExternalLink,
} from "lucide-react";

import useCMSResource from "../../../hooks/useCMSResource";
import { useUnsavedChanges } from "../../../hooks/useUnsavedChanges";

import {
    getProjects,
    createProject,
    updateProject,
    deleteProject,
} from "../../../services/cms/projectsService";

import {
    validateProject,
    getSafeUrl,
} from "../../../utils/cmsValidation";

import {
    CMS_ERROR_CODES,
    getCMSErrorDetails,
} from "../../../utils/cmsErrors";

import { syncGithubRepositories, getGithubSyncEnabled } from "../../../services/cms/githubSyncService";

import ProjectForm from "../../forms/ProjectForm";
import MediaUpload from "../../components/common/MediaUpload";

import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import DataTable from "../../components/common/DataTable";
import SearchBar from "../../components/common/SearchBar";
import StatusBadge from "../../components/common/StatusBadge";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import OperationFeedback from "../../components/common/OperationFeedback";
import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";


// ============================================================
// DEFAULT VALUES AND CONFIGURATION
// ============================================================

const EMPTY_PROJECT = {
    title: "", source_type: "manual", github_repo_id: null,
    description: "", github_url: "", demo_url: "", image_url: "",
    language: "", technologies: "", display_order: "0",
    is_featured: false, is_published: false,
};

const AUTH_ERRORS = [
    CMS_ERROR_CODES.SESSION_EXPIRED,
    CMS_ERROR_CODES.PERMISSION_DENIED,
    CMS_ERROR_CODES.MFA_REQUIRED,
];

const REFRESH_ERRORS = [
    ...AUTH_ERRORS,
    CMS_ERROR_CODES.CONFLICT,
    CMS_ERROR_CODES.NOT_FOUND,
];

const BUTTON_STYLE =
    "inline-flex items-center justify-center gap-2 rounded-xl " +
    "border border-slate-700 bg-slate-900 px-4 py-2.5 " +
    "text-sm text-slate-300 transition hover:border-cyan-500/40 " +
    "hover:text-cyan-400 disabled:cursor-not-allowed disabled:opacity-50";


// ============================================================
// HELPERS
// ============================================================

function createValues(record = null) {

    if (!record) {
        return { ...EMPTY_PROJECT };
    }

    return {
        ...EMPTY_PROJECT,
        title: record.title ?? "",
        source_type: record.source_type,
        github_repo_id: record.github_repo_id ?? null,
        description: record.description ?? "",
        github_url: record.github_url ?? "",
        demo_url: record.demo_url ?? "",
        image_url: record.image_url ?? "",
        language: record.language ?? "",
        technologies: Array.isArray(record.technologies) ? record.technologies.join("\n") : "",
        display_order: String(record.display_order ?? 0),
        is_featured: Boolean(record.is_featured),
        is_published: Boolean(record.is_published),
    };
}


function getChanges(values, baseline) {

    return Object.fromEntries(
        Object.entries(values).filter(
            ([key, value]) => value !== baseline[key]
        )
    );
}


function requiresRefresh(details) {

    return (
        REFRESH_ERRORS.includes(details.code) ||
        details.outcomeUncertain ||
        details.mutationCommitted
    );
}





// ============================================================
// TABLE COLUMNS
// ============================================================

const COLUMNS = [
    { key: "title", label: "Project", render: (record) => (
        <div className="min-w-48"><p className="font-medium text-slate-100">{record.title}</p>
        <p className="text-xs text-slate-400">{record.language || "No language specified"}</p></div>
    ) },
    { key: "source_type", label: "Source", render: (record) => record.source_type === "github" ? "GitHub" : "Manual" },
    { key: "technologies", label: "Technologies", render: (record) => record.technologies?.length ?? 0 },
    { key: "github_url", label: "Repository", render: (record) => renderProjectLink(record.github_url, "Repository") },
    { key: "demo_url", label: "Demo", render: (record) => renderProjectLink(record.demo_url, "Demo") },
    { key: "is_featured", label: "Featured", render: (record) => record.is_featured ? "Yes" : "No" },
    { key: "display_order", label: "Order" },
    { key: "is_published", label: "Status", render: (record) => <StatusBadge status={record.is_published} /> },
];

function renderProjectLink(value, label) {
    const url = getSafeUrl(value);
    return url ? <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-cyan-400">{label}<ExternalLink size={14} /></a> : "-";
}

// ============================================================
// PROJECTS WORKSPACE
// ============================================================

function ProjectsWorkspace({ resource }) {

    const {
        data,
        refresh,
        refreshing,
        error,
    } = resource;

    const records = data ?? [];

    const [search, setSearch] = useState("");
    const [publicationFilter, setPublicationFilter] =
        useState("all");

    const [sourceFilter, setSourceFilter] = useState("all");
    const [featuredFilter, setFeaturedFilter] = useState("all");
    const [editor, setEditor] = useState(null);
    const [values, setValues] =
        useState({ ...EMPTY_PROJECT });

    const [fieldErrors, setFieldErrors] = useState({});
    const [feedback, setFeedback] = useState(null);
    const [confirmation, setConfirmation] = useState(null);

    const [syncEnabled, setSyncEnabled] = useState(null);
    const [publishNew, setPublishNew] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [refreshRequired, setRefreshRequired] = useState(false);
    const [accessBlocked, setAccessBlocked] = useState(false);

    const operationLock = useRef(false);
    const uploadLock = useRef(false);
    const [mediaUploading, setMediaUploading] = useState(false);

    function beginMediaUpload() {
        if (!mountedRef.current || operationLock.current || uploadLock.current || busy || confirmation || controlsDisabled || !editor) return false;
        uploadLock.current = true;
        setMediaUploading(true);
        return true;
    }

    function endMediaUpload() {
        uploadLock.current = false;
        if (mountedRef.current) setMediaUploading(false);
    }
    const mountedRef = useRef(false);

    const busy = mediaUploading || submitting || refreshing;

    const dirty = Boolean(
        editor &&
        Object.keys(
            getChanges(values, editor.baseline)
        ).length > 0
    );

    const controlsDisabled =
        busy ||
        refreshRequired ||
        accessBlocked ||
        Boolean(error);

    const publishedCount = records.filter(
        (record) => record.is_published
    ).length;

    const draftCount = records.length - publishedCount;

    const query = search.trim().toLowerCase();

    const filteredRecords = records.filter((record) => {

        const matchesPublication =
            publicationFilter === "all" ||
            (
                publicationFilter === "published" &&
                record.is_published
            ) ||
            (
                publicationFilter === "draft" &&
                !record.is_published
            );

        const searchableText = [
            record.title,
            record.language,
            record.source_type,
            record.github_url,
            record.demo_url,
            record.description,
            ...(Array.isArray(record.technologies)
                ? record.technologies
                : []),
        ].filter(Boolean).join(" ").toLowerCase();

        return (
            matchesPublication &&
            (sourceFilter === "all" || record.source_type === sourceFilter) &&
            (featuredFilter === "all" || Boolean(record.is_featured) === (featuredFilter === "featured")) &&
            searchableText.includes(query)
        );
    });


    useEffect(() => {

        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };

    }, []);

    useEffect(() => {
        let active = true;
        getGithubSyncEnabled().then(value => {
            if (active) setSyncEnabled(value);
        }).catch(() => {
            if (active) setSyncEnabled(false);
        });
        return () => { active = false; };
    }, [refreshing]);

    useUnsavedChanges(dirty || mediaUploading, submitting);


    // ========================================================
    // EDITOR OPERATIONS
    // ========================================================

    function closeEditor() {

        setEditor(null);
        setValues({ ...EMPTY_PROJECT });
        setFieldErrors({});
    }


    function openEditor(record = null) {

        if (controlsDisabled || uploadLock.current || operationLock.current) {
            return;
        }

        const baseline = createValues(record);

        setEditor({
            mode: record ? "edit" : "create",
            id: record?.id ?? null,
            expectedUpdatedAt: record?.updated_at ?? null,
            record,
            baseline,
        });

        setValues({ ...baseline });
        setFieldErrors({});
        setFeedback(null);
    }


    function handleChange(value, name) {
        if (uploadLock.current || operationLock.current) return;
        applyFieldChange(value, name);
    }

    function applyFieldChange(value, name) {

        setValues((previous) => ({
            ...previous,
            [name]: value,
        }));

        setFieldErrors((previous) => {

            const next = { ...previous };

            delete next[name];
            delete next._form;

            return next;
        });
    }


    function handleCancel() {

        if (busy || uploadLock.current || operationLock.current) {
            return;
        }

        if (dirty) {

            setConfirmation({
                type: "discard",
                title: "Discard unsaved changes?",
                message:
                    "Your unsaved project changes will be lost.",
                confirmLabel: "Discard Changes",
            });

            return;
        }

        closeEditor();
    }


    // ========================================================
    // ERROR HANDLING
    // ========================================================

    function reportFailure(caught, operation) {

        if (!mountedRef.current) {
            return;
        }

        const details = getCMSErrorDetails(
            caught,
            { operation }
        );

        if (details.fieldErrors) {
            setFieldErrors(details.fieldErrors);
        }

        if (requiresRefresh(details)) {
            setRefreshRequired(true);
        }

        if (AUTH_ERRORS.includes(details.code)) {
            setAccessBlocked(true);
        }

        setFeedback({
            type: requiresRefresh(details)
                ? "warning"
                : "error",

            title: "Operation could not be completed",
            message: details.message,
        });
    }


    async function refreshAfterMutation(message) {

        if (!mountedRef.current) {
            return;
        }

        setRefreshRequired(true);

        const result = await refresh();

        if (!mountedRef.current) {
            return;
        }

        if (result?.ok) {

            setRefreshRequired(false);
            setAccessBlocked(false);

            setFeedback({
                type: "success",
                title: "Success",
                message,
            });

        } else {

            if (AUTH_ERRORS.includes(result?.error?.code)) {
                setAccessBlocked(true);
            }

            setFeedback({
                type: "warning",
                title: "Changes saved; refresh required",
                message:
                    `${message} Reload records before making further changes.`,
            });
        }
    }


    // ========================================================
    // CREATE AND UPDATE
    // ========================================================

    async function handleSubmit(event) {

        event.preventDefault();

        if (
            !editor ||
            controlsDisabled ||
            uploadLock.current || operationLock.current
        ) {
            return;
        }

        const editing = editor.mode === "edit";

        const input = editing
            ? getChanges(values, editor.baseline)
            : { ...values, source_type: "manual", github_repo_id: null };

        if (editing && Object.keys(input).length === 0) {
            return;
        }

        operationLock.current = true;
        setSubmitting(true);
        setFieldErrors({});
        setFeedback(null);

        try {

            const payload = validateProject(
                input,
                {
                    mode: editing ? "update" : "create",
                    current: editor.record,
                }
            );

            if (editing) {

                await updateProject(
                    editor.id,
                    payload,
                    {
                        expectedUpdatedAt:
                            editor.expectedUpdatedAt,
                    }
                );

            } else {

                await createProject(payload);
            }

            if (!mountedRef.current) {
                return;
            }

            closeEditor();

            await refreshAfterMutation(
                editing
                    ? "Project updated successfully."
                    : "Project created successfully."
            );

        } catch (caught) {

            reportFailure(
                caught,
                editing ? "update" : "create"
            );

        } finally {

            operationLock.current = false;

            if (mountedRef.current) {
                setSubmitting(false);
            }
        }
    }


    // ========================================================
    // DELETE OPERATIONS
    // ========================================================

    function requestDelete(record) {

        if (record.source_type !== "manual") return;

        if (
            controlsDisabled ||
            editor ||
            uploadLock.current || operationLock.current
        ) {
            return;
        }

        setConfirmation({
            type: "delete",
            title: "Delete project?",
            message:
                `Are you sure you want to delete "${record.title}"? ` +
                "This action cannot be undone.",

            confirmLabel: "Delete Project",

            record: {
                id: record.id,
                updated_at: record.updated_at,
            },
        });
    }


    async function handleDelete(record) {

        if (controlsDisabled || uploadLock.current || operationLock.current) {
            return;
        }

        operationLock.current = true;
        setSubmitting(true);
        setFeedback(null);

        try {

            await deleteProject(
                record.id,
                {
                    expectedUpdatedAt: record.updated_at,
                }
            );

            if (!mountedRef.current) {
                return;
            }

            setConfirmation(null);

            await refreshAfterMutation(
                "Project deleted successfully."
            );

        } catch (caught) {

            if (mountedRef.current) {
                setConfirmation(null);
            }

            reportFailure(caught, "delete");

        } finally {

            operationLock.current = false;

            if (mountedRef.current) {
                setSubmitting(false);
            }
        }
    }


    // ========================================================
    // REFRESH AND RECOVERY
    // ========================================================

    async function reloadRecords() {

        if (busy || uploadLock.current || operationLock.current) {
            return;
        }

        operationLock.current = true;
        setSubmitting(true);
        setConfirmation(null);

        try {

            const result = await refresh();

            if (!mountedRef.current) {
                return;
            }

            if (result?.ok) {

                closeEditor();
                setRefreshRequired(false);
                setAccessBlocked(false);

                setFeedback({
                    type: "success",
                    title: "Records refreshed",
                    message:
                        "The latest project records have been loaded.",
                });

            } else {

                setRefreshRequired(true);

                if (AUTH_ERRORS.includes(result?.error?.code)) {
                    setAccessBlocked(true);
                }

                setFeedback({
                    type: "error",
                    title: "Refresh failed",
                    message:
                        result?.error?.message ||
                        "Unable to reload project records.",
                });
            }

        } catch (caught) {

            setRefreshRequired(true);
            reportFailure(caught, "read");

        } finally {

            operationLock.current = false;

            if (mountedRef.current) {
                setSubmitting(false);
            }
        }
    }


    function handleRefresh() {

        if (busy || uploadLock.current || operationLock.current) {
            return;
        }

        if (dirty) {

            setConfirmation({
                type: "refresh",
                title: "Reload project records?",
                message:
                    "Refreshing will discard your unsaved changes.",
                confirmLabel: "Discard and Refresh",
            });

            return;
        }

        return reloadRecords();
    }


    async function handleGithubSync() {
        if (syncEnabled !== true || controlsDisabled || editor || uploadLock.current || operationLock.current) return;

        operationLock.current = true;
        setSubmitting(true);
        setConfirmation(null);
        setFeedback(null);

        try {
            const result = await syncGithubRepositories({ publishNew });
            if (!mountedRef.current) return;

            const { summary } = result;
            const message =
            `Fetched: ${summary.fetched}. ` +
            `Imported: ${summary.imported}. ` +
            `Existing: ${summary.existing}. ` +
            `Duplicates: ${summary.duplicates}. ` +
            `Unavailable: ${summary.unavailable}. ` +
            `Invalid: ${summary.invalid}. Reconciled: ${summary.reconciled}. ` +
            `Unconfirmed: ${summary.remainingUnconfirmed}.`;

            setRefreshRequired(true);
            const refreshed = await refresh();
            if (!mountedRef.current) return;

            setRefreshRequired(!refreshed?.ok);
            setAccessBlocked(AUTH_ERRORS.includes(refreshed?.error?.code));
            const complete = result.status === "success" && refreshed?.ok;
            setFeedback({
                type: complete ? "success" : "warning",
                title: complete ? "GitHub synchronization complete" : "Synchronization needs attention",
                message: message + (result.failure ? ` ${result.failure.message}${result.failure.mutationCommitted ? " A database write was confirmed." : ""}${result.failure.outcomeUncertain ? " A write outcome is uncertain." : ""}` : "") +
                    (!refreshed?.ok ? " Refresh records before continuing." : ""),
            });
        } catch (caught) {
            if (mountedRef.current) {
                reportFailure(caught, "read");
            }
        } finally {
            operationLock.current = false;
            if (mountedRef.current) setSubmitting(false);
        }
    }

    async function handleConfirmation() {

        if (!confirmation || uploadLock.current || operationLock.current) {
            return;
        }

        if (confirmation.type === "delete") {

            await handleDelete(confirmation.record);

        } else if (confirmation.type === "discard") {

            closeEditor();
            setConfirmation(null);

        } else if (confirmation.type === "github-sync") {

            await handleGithubSync();

        } else if (confirmation.type === "refresh") {

            await reloadRecords();
        }
    }


    // ========================================================
    // WORKSPACE UI
    // ========================================================

    return (
        <div className="space-y-6">

            <PageHeader
                title="Projects Management"
                description="Manage manual and GitHub-linked projects, featured status and visibility."
                actionLabel={editor ? undefined : "Add Project"}
                actionIcon={Plus}
                onAction={editor ? undefined : () => openEditor()}
                actionDisabled={controlsDisabled}
            >
                <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={busy}
                    className={BUTTON_STYLE}
                >
                    <RefreshCw
                        size={16}
                        className={refreshing ? "animate-spin" : ""}
                    />

                    Refresh
                </button>
            </PageHeader>


            <OperationFeedback
                type="info"
                title="Public portfolio integration"
                message="Project changes are reflected on the public portfolio after refreshing the page. Unpublished CMS projects remain hidden."
            />


            {!editor && !accessBlocked && (
                <section className="space-y-3 rounded-2xl border border-slate-800 bg-[#0D1424] p-4 sm:p-6">
                    <h2 className="font-semibold text-slate-100">GitHub Synchronization</h2>
                    <p className="text-sm text-slate-400">
                        Import eligible repositories from your configured GitHub account.
                        Existing CMS projects will not be overwritten.
                    </p>
                    {syncEnabled !== true && <p className="text-sm text-amber-400">
                        {syncEnabled === null ? "Checking synchronization settings..." : "Synchronization is disabled or settings could not be verified. Refresh to retry."}
                    </p>}
                    <label className="flex items-center gap-2 text-sm text-slate-200">
                        <input type="checkbox" checked={publishNew}
                            disabled={syncEnabled !== true || controlsDisabled || Boolean(confirmation)}
                            onChange={(event) => setPublishNew(event.target.checked)} />
                        Publish newly imported repositories
                    </label>
                    {!publishNew && (
                        <p className="text-sm text-amber-400">
                            Importing as drafts hides those repositories from the public portfolio.
                        </p>
                    )}
                    <button type="button" className={BUTTON_STYLE}
                        disabled={syncEnabled !== true || controlsDisabled || Boolean(confirmation)}
                        onClick={() => setConfirmation({
                            type: "github-sync",
                            title: "Synchronize GitHub repositories?",
                            message: publishNew
                                ? "New eligible repositories will be imported as published projects. Existing records will remain unchanged."
                                : "New repositories will be imported as drafts and hidden from the public portfolio. Existing records will remain unchanged.",
                            confirmLabel: "Sync GitHub",
                        })}>
                        <RefreshCw size={16} /> Sync GitHub
                    </button>
                </section>
            )}

            {feedback && (
                <OperationFeedback
                    type={feedback.type}
                    title={feedback.title}
                    message={feedback.message}
                    onDismiss={() => setFeedback(null)}
                />
            )}


            {error && (
                <OperationFeedback
                    type="error"
                    title="Unable to load latest records"
                    message={error.message}
                />
            )}


            {refreshRequired && (
                <OperationFeedback
                    type="warning"
                    title="Refresh required"
                    message="Reload the latest project records before attempting another modification."
                />
            )}


            {accessBlocked ? (

                <ErrorState
                    title="Administrative access unavailable"
                    message="Your current session could not be verified. Refresh to retry."
                    onRetry={handleRefresh}
                    retrying={busy}
                />

            ) : (

                <>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        <StatCard
                            title="Total Projects"
                            value={records.length}
                            icon={FolderKanban}
                            color="cyan"
                            description="All project records"
                        />

                        <StatCard
                            title="Published"
                            value={publishedCount}
                            icon={Globe}
                            color="emerald"
                            description="Published projects"
                        />

                        <StatCard
                            title="Drafts"
                            value={draftCount}
                            icon={FileText}
                            color="amber"
                            description="Unpublished projects"
                        />

                        <StatCard title="Featured" value={records.filter((record) => record.is_featured).length} icon={FolderKanban} color="cyan" description="Featured projects" />
                    </div>

                    {editor ? (

                        <div className="space-y-5">

                            <section className="space-y-4 rounded-2xl border border-slate-800 bg-[#0D1424] p-5">

                                <div>
                                    <h2 className="font-semibold text-slate-100">
                                        Project Image
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-400">
                                        Upload an image, then save the project to apply it.
                                    </p>
                                </div>

                                {getSafeUrl(values.image_url, { allowLocal: true }) && (
                                    <img
                                        src={getSafeUrl(values.image_url, { allowLocal: true })}
                                        alt="Current project image"
                                        className="h-40 max-w-full rounded-xl object-contain"
                                    />
                                )}

                                <MediaUpload
                            onUploadStart={beginMediaUpload}
                            onUploadEnd={endMediaUpload}
                                    label="Upload project image"
                                    mediaType="projectImage"
                                    disabled={
                                        controlsDisabled ||
                                        Boolean(confirmation)
                                    }
                                    onUploaded={(media) => {

                                        if (
                                            !mountedRef.current || !uploadLock.current ||
                                            operationLock.current ||
                                            !media.publicUrl
                                        ) {
                                            throw new Error(
                                                "Project editor is unavailable."
                                            );
                                        }

                                        applyFieldChange(
                                            media.publicUrl,
                                            "image_url"
                                        );
                                    }}
                                />

                                <p className="text-xs text-slate-400">
                                    Uploaded images are publicly accessible.
                                    Do not upload confidential content.
                                </p>

                            </section>

                            <ProjectForm
                            values={values}
                            fieldErrors={fieldErrors}
                            onChange={handleChange}
                            onSubmit={handleSubmit}
                            onCancel={handleCancel}
                            submitting={submitting || mediaUploading}
                            disabled={controlsDisabled}
                            mode={editor.mode}
                            dirty={
                                editor.mode === "create" || dirty
                            }
                        />
                        </div>

                    ) : (

                        <section className="space-y-4 rounded-2xl border border-slate-800 bg-[#0D1424] p-4 sm:p-6">

                            <div className="flex flex-col gap-4 xl:flex-row xl:flex-wrap xl:items-center xl:justify-between">

                                <SearchBar
                                    value={search}
                                    onChange={setSearch}
                                    placeholder="Search projects..."
                                    label="Search projects"
                                    disabled={busy}
                                />

                                <select
                                    aria-label="Filter project publication status"
                                    value={publicationFilter}
                                    onChange={(event) =>
                                        setPublicationFilter(
                                            event.target.value
                                        )
                                    }
                                    disabled={busy}
                                    className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-slate-200 outline-none focus:border-cyan-500"
                                >
                                    <option value="all">
                                        All Statuses
                                    </option>

                                    <option value="published">
                                        Published
                                    </option>

                                    <option value="draft">
                                        Drafts
                                    </option>
                                </select>

                                <select aria-label="Filter project source" value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)} disabled={busy} className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-slate-200">
                                    <option value="all">All Sources</option><option value="manual">Manual</option><option value="github">GitHub</option>
                                </select>
                                <select aria-label="Filter featured status" value={featuredFilter} onChange={(event) => setFeaturedFilter(event.target.value)} disabled={busy} className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-slate-200">
                                    <option value="all">All Projects</option><option value="featured">Featured</option><option value="not-featured">Not Featured</option>
                                </select>
                            </div>

                            <p className="text-sm text-slate-400">
                                Showing {filteredRecords.length} of {records.length} projects
                            </p>


                            <DataTable
                                columns={COLUMNS}
                                rows={filteredRecords}
                                getRowId={(record) => record.id}
                                getRowLabel={(record) => record.title}
                                onEdit={openEditor}
                                onDelete={requestDelete}
                                canDelete={(record) => record.source_type === "manual"}
                                disabled={controlsDisabled}
                                caption="Project records"
                                emptyTitle="No projects found"
                                emptyDescription="Add a project or adjust your search filters."
                            />

                        </section>
                    )}

                </>
            )}


            {confirmation && (

                <ConfirmDialog
                    open
                    title={confirmation.title}
                    message={confirmation.message}
                    confirmLabel={confirmation.confirmLabel}
                    cancelLabel="Cancel"
                    onConfirm={handleConfirmation}
                    onCancel={() => {
                        if (!busy) {
                            setConfirmation(null);
                        }
                    }}
                    submitting={submitting || mediaUploading}
                    variant={
                        confirmation.type === "delete"
                            ? "danger"
                            : "warning"
                    }
                />
            )}

        </div>
    );
}


// ============================================================
// PAGE ENTRY POINT
// ============================================================
export default function ProjectsManagement() {
    const resource = useCMSResource(getProjects, { resourceKey: "admin-projects" });
    if (!resource.enabled) return null;
    if (resource.loading) return <LoadingState message="Loading projects..." />;
    if (!resource.data || AUTH_ERRORS.includes(resource.error?.code)) {
        return <ErrorState title="Unable to load projects" message={resource.error?.message || "Project records are currently unavailable."} onRetry={resource.refresh} retrying={resource.refreshing} />;
    }
    return <ProjectsWorkspace resource={resource} />;
}
