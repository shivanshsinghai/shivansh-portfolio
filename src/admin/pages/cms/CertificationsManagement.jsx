import { useEffect, useRef, useState } from "react";

import {
    Award,
    Globe,
    FileText,
    RefreshCw,
    Plus,
    ExternalLink,
} from "lucide-react";

import useCMSResource from "../../../hooks/useCMSResource";
import { useUnsavedChanges } from "../../../hooks/useUnsavedChanges";

import {
    getCertifications,
    createCertification,
    updateCertification,
    deleteCertification,
} from "../../../services/cms/certificationsService";

import {
    validateCertification,
} from "../../../utils/cmsValidation";

import {
    CMS_ERROR_CODES,
    getCMSErrorDetails,
} from "../../../utils/cmsErrors";

import CertificationForm from "../../forms/CertificationForm";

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

const EMPTY_CERTIFICATION = {
    title: "",
    issuer: "",
    platform: "",
    issued_date: "",
    duration_hours: "",
    credential_id: "",
    credential_url: "",
    description: "",
    skills: "",
    display_order: "0",
    is_published: false,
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
        return { ...EMPTY_CERTIFICATION };
    }

    return {
        title: record.title ?? "",
        issuer: record.issuer ?? "",
        platform: record.platform ?? "",
        issued_date: record.issued_date ?? "",

        duration_hours:
            record.duration_hours == null
                ? ""
                : String(record.duration_hours),

        credential_id: record.credential_id ?? "",
        credential_url: record.credential_url ?? "",
        description: record.description ?? "",

        skills: Array.isArray(record.skills)
            ? record.skills.join("\n")
            : "",

        display_order: String(record.display_order ?? 0),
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


function getSafeCredentialUrl(value) {

    if (!value || typeof value !== "string") {
        return null;
    }

    try {
        const url = new URL(value);

        if (
            !["http:", "https:"].includes(url.protocol) ||
            url.username ||
            url.password
        ) {
            return null;
        }

        return url.href;

    } catch {
        return null;
    }
}


// ============================================================
// TABLE COLUMNS
// ============================================================

const COLUMNS = [
    {
        key: "title",
        label: "Certification",
        render: (record) => (
            <div className="min-w-48">
                <p className="font-medium text-slate-100">
                    {record.title}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                    {record.platform || "No platform specified"}
                </p>
            </div>
        ),
    },

    {
        key: "issuer",
        label: "Issuer",
    },

    {
        key: "issued_date",
        label: "Issued Date",
        render: (record) => record.issued_date || "-",
    },

    {
        key: "duration_hours",
        label: "Duration",
        render: (record) =>
            record.duration_hours == null
                ? "-"
                : `${record.duration_hours} hrs`,
    },

    {
        key: "skills",
        label: "Skills",
        render: (record) => (
            <span className="text-sm text-slate-400">
                {Array.isArray(record.skills)
                    ? record.skills.length
                    : 0}
            </span>
        ),
    },

    {
        key: "credential_url",
        label: "Credential",
        render: (record) => {

            const url = getSafeCredentialUrl(
                record.credential_url
            );

            return url ? (
                <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-cyan-400 hover:text-cyan-300"
                >
                    Verify
                    <ExternalLink size={14} />
                </a>
            ) : (
                <span className="text-slate-500">-</span>
            );
        },
    },

    {
        key: "display_order",
        label: "Order",
    },

    {
        key: "is_published",
        label: "Status",
        render: (record) => (
            <StatusBadge status={record.is_published} />
        ),
    },
];


// ============================================================
// CERTIFICATIONS WORKSPACE
// ============================================================

function CertificationsWorkspace({ resource }) {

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

    const [editor, setEditor] = useState(null);
    const [values, setValues] =
        useState({ ...EMPTY_CERTIFICATION });

    const [fieldErrors, setFieldErrors] = useState({});
    const [feedback, setFeedback] = useState(null);
    const [confirmation, setConfirmation] = useState(null);

    const [submitting, setSubmitting] = useState(false);
    const [refreshRequired, setRefreshRequired] = useState(false);
    const [accessBlocked, setAccessBlocked] = useState(false);

    const operationLock = useRef(false);
    const mountedRef = useRef(false);

    const busy = submitting || refreshing;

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
            record.issuer,
            record.platform,
            record.credential_id,
            record.description,
            ...(Array.isArray(record.skills)
                ? record.skills
                : []),
        ].filter(Boolean).join(" ").toLowerCase();

        return (
            matchesPublication &&
            searchableText.includes(query)
        );
    });


    useEffect(() => {

        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };

    }, []);

    useUnsavedChanges(dirty, submitting);


    // ========================================================
    // EDITOR OPERATIONS
    // ========================================================

    function closeEditor() {

        setEditor(null);
        setValues({ ...EMPTY_CERTIFICATION });
        setFieldErrors({});
    }


    function openEditor(record = null) {

        if (controlsDisabled || operationLock.current) {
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

        if (busy || operationLock.current) {
            return;
        }

        if (dirty) {

            setConfirmation({
                type: "discard",
                title: "Discard unsaved changes?",
                message:
                    "Your unsaved certification changes will be lost.",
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
            operationLock.current
        ) {
            return;
        }

        const editing = editor.mode === "edit";

        const input = editing
            ? getChanges(values, editor.baseline)
            : values;

        if (editing && Object.keys(input).length === 0) {
            return;
        }

        operationLock.current = true;
        setSubmitting(true);
        setFieldErrors({});
        setFeedback(null);

        try {

            const payload = validateCertification(
                input,
                {
                    mode: editing ? "update" : "create",
                    current: editor.record,
                }
            );

            if (editing) {

                await updateCertification(
                    editor.id,
                    payload,
                    {
                        expectedUpdatedAt:
                            editor.expectedUpdatedAt,
                    }
                );

            } else {

                await createCertification(payload);
            }

            if (!mountedRef.current) {
                return;
            }

            closeEditor();

            await refreshAfterMutation(
                editing
                    ? "Certification updated successfully."
                    : "Certification created successfully."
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

        if (
            controlsDisabled ||
            editor ||
            operationLock.current
        ) {
            return;
        }

        setConfirmation({
            type: "delete",
            title: "Delete certification?",
            message:
                `Are you sure you want to delete "${record.title}"? ` +
                "This action cannot be undone.",

            confirmLabel: "Delete Certification",

            record: {
                id: record.id,
                updated_at: record.updated_at,
            },
        });
    }


    async function handleDelete(record) {

        if (controlsDisabled || operationLock.current) {
            return;
        }

        operationLock.current = true;
        setSubmitting(true);
        setFeedback(null);

        try {

            await deleteCertification(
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
                "Certification deleted successfully."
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

        if (busy || operationLock.current) {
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
                        "The latest certification records have been loaded.",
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
                        "Unable to reload certification records.",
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

        if (busy || operationLock.current) {
            return;
        }

        if (dirty) {

            setConfirmation({
                type: "refresh",
                title: "Reload certification records?",
                message:
                    "Refreshing will discard your unsaved changes.",
                confirmLabel: "Discard and Refresh",
            });

            return;
        }

        return reloadRecords();
    }


    async function handleConfirmation() {

        if (!confirmation || operationLock.current) {
            return;
        }

        if (confirmation.type === "delete") {

            await handleDelete(confirmation.record);

        } else if (confirmation.type === "discard") {

            closeEditor();
            setConfirmation(null);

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
                title="Certifications Management"
                description="Manage professional certifications, credentials and publication status."
                actionLabel={editor ? undefined : "Add Certification"}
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
                message="Certification changes are stored in Supabase. The public portfolio will reflect these changes after dynamic data integration."
            />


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
                    message="Reload the latest certification records before attempting another modification."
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

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

                        <StatCard
                            title="Total Certifications"
                            value={records.length}
                            icon={Award}
                            color="cyan"
                            description="All certification records"
                        />

                        <StatCard
                            title="Published"
                            value={publishedCount}
                            icon={Globe}
                            color="emerald"
                            description="Published certifications"
                        />

                        <StatCard
                            title="Drafts"
                            value={draftCount}
                            icon={FileText}
                            color="amber"
                            description="Unpublished certifications"
                        />

                    </div>


                    {editor ? (

                        <CertificationForm
                            values={values}
                            fieldErrors={fieldErrors}
                            onChange={handleChange}
                            onSubmit={handleSubmit}
                            onCancel={handleCancel}
                            submitting={submitting}
                            disabled={controlsDisabled}
                            mode={editor.mode}
                            dirty={
                                editor.mode === "create" || dirty
                            }
                        />

                    ) : (

                        <section className="space-y-4 rounded-2xl border border-slate-800 bg-[#0D1424] p-4 sm:p-6">

                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                                <SearchBar
                                    value={search}
                                    onChange={setSearch}
                                    placeholder="Search certifications..."
                                    label="Search certifications"
                                    disabled={busy}
                                />

                                <select
                                    aria-label="Filter certification publication status"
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

                            </div>


                            <p className="text-sm text-slate-400">
                                Showing {filteredRecords.length} of {records.length} certifications
                            </p>


                            <DataTable
                                columns={COLUMNS}
                                rows={filteredRecords}
                                getRowId={(record) => record.id}
                                getRowLabel={(record) => record.title}
                                onEdit={openEditor}
                                onDelete={requestDelete}
                                disabled={controlsDisabled}
                                caption="Certification records"
                                emptyTitle="No certifications found"
                                emptyDescription="Add a certification or adjust your search filters."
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
                    submitting={submitting}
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

export default function CertificationsManagement() {

    const resource = useCMSResource(
        getCertifications,
        {
            resourceKey: "admin-certifications",
        }
    );

    if (!resource.enabled) {
        return null;
    }

    if (resource.loading) {

        return (
            <LoadingState
                message="Loading certifications..."
            />
        );
    }

    if (
        !resource.data ||
        AUTH_ERRORS.includes(resource.error?.code)
    ) {

        return (
            <ErrorState
                title="Unable to load certifications"
                message={
                    resource.error?.message ||
                    "Certification records are currently unavailable."
                }
                onRetry={resource.refresh}
                retrying={resource.refreshing}
            />
        );
    }

    return (
        <CertificationsWorkspace resource={resource} />
    );
}
