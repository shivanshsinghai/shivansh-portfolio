
import { useEffect, useRef, useState } from "react";

import {
    GraduationCap,
    BookOpen,
    Globe,
    RefreshCw,
    Plus,
} from "lucide-react";

import useCMSResource from "../../../hooks/useCMSResource";
import { useUnsavedChanges } from "../../../hooks/useUnsavedChanges";

import {
    getEducation,
    getTraining,
    createEducation,
    updateEducation,
    deleteEducation,
    createTraining,
    updateTraining,
    deleteTraining,
} from "../../../services/cms/educationService";

import {
    validateEducation,
    validateTraining,
} from "../../../utils/cmsValidation";

import {
    CMS_ERROR_CODES,
    getCMSErrorDetails,
} from "../../../utils/cmsErrors";

import EducationForm from "../../forms/EducationForm";
import TrainingForm from "../../forms/TrainingForm";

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
// DEFAULT VALUES
// ============================================================

const EMPTY_EDUCATION = {
    degree: "",
    institution: "",
    location: "",
    graduation_year: "",
    display_order: "0",
    is_published: false,
};

const EMPTY_TRAINING = {
    title: "",
    institution: "",
    location: "",
    start_date: "",
    end_date: "",
    is_ongoing: true,
    description: "",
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

const RESOURCE_CONFIG = {
    education: {
        label: "Education",
        defaults: EMPTY_EDUCATION,
        validate: validateEducation,
        create: createEducation,
        update: updateEducation,
        remove: deleteEducation,
    },

    training: {
        label: "Training",
        defaults: EMPTY_TRAINING,
        validate: validateTraining,
        create: createTraining,
        update: updateTraining,
        remove: deleteTraining,
    },
};

const BUTTON_STYLE = `
    inline-flex items-center justify-center gap-2
    rounded-xl border border-slate-700
    px-4 py-2.5 text-sm font-medium text-slate-300
    hover:bg-slate-800 hover:text-white
    focus-visible:outline-2 focus-visible:outline-cyan-400
    disabled:cursor-not-allowed disabled:opacity-50
`;


// ============================================================
// HELPERS
// ============================================================

async function fetchEducationData({ signal } = {}) {
    const [education, training] = await Promise.all([
        getEducation({ signal }),
        getTraining({ signal }),
    ]);

    return { education, training };
}

function createValues(type, record = null) {
    const defaults = RESOURCE_CONFIG[type].defaults;

    if (!record) {
        return { ...defaults };
    }

    return Object.fromEntries(
        Object.keys(defaults).map((field) => [
            field,

            ["display_order", "graduation_year"].includes(field)
                ? String(record[field] ?? defaults[field])
                : record[field] ?? defaults[field],
        ])
    );
}

function getChanges(values, baseline) {
    return Object.fromEntries(
        Object.entries(values).filter(
            ([field, value]) => value !== baseline[field]
        )
    );
}

function requiresRefresh(details) {
    return Boolean(
        details.outcomeUncertain ||
        details.mutationCommitted ||
        REFRESH_ERRORS.includes(details.code)
    );
}

function getRecordName(type, record) {
    return type === "education"
        ? record.degree
        : record.title;
}


// ============================================================
// MANAGEMENT WORKSPACE
// ============================================================

function EducationWorkspace({ resource }) {

    const { data, refresh, refreshing, error } = resource;

    const education = data.education;
    const training = data.training;

    const [activeTab, setActiveTab] = useState("education");
    const [search, setSearch] = useState("");
    const [publicationFilter, setPublicationFilter] = useState("");
    const [trainingFilter, setTrainingFilter] = useState("");

    const [editor, setEditor] = useState(null);
    const [values, setValues] = useState({});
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
        ).length
    );

    const controlsDisabled =
        busy ||
        refreshRequired ||
        accessBlocked ||
        Boolean(error);

    const publishedCount = [
        ...education,
        ...training,
    ].filter((record) => record.is_published).length;

    const query = search.trim().toLowerCase();

    const records = activeTab === "education"
        ? education
        : training;

    const filteredRecords = records.filter((record) => {

        const searchableText = [
            getRecordName(activeTab, record),
            record.institution,
            record.location,
            record.graduation_year,
            record.description,
        ]
            .filter((value) => value != null)
            .join(" ")
            .toLowerCase();

        const matchesSearch =
            searchableText.includes(query);

        const matchesPublication =
            !publicationFilter ||
            String(record.is_published) === publicationFilter;

        const matchesTraining =
            activeTab !== "training" ||
            !trainingFilter ||
            String(record.is_ongoing) === trainingFilter;

        return (
            matchesSearch &&
            matchesPublication &&
            matchesTraining
        );
    });


    // ========================================================
    // LIFECYCLE AND NAVIGATION PROTECTION
    // ========================================================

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
        setValues({});
        setFieldErrors({});
    }

    function openEditor(type, record = null) {

        if (
            operationLock.current ||
            controlsDisabled
        ) return;

        const baseline = createValues(type, record);

        setEditor({
            type,
            mode: record ? "edit" : "create",
            record,
            baseline,
        });

        setValues({ ...baseline });
        setFieldErrors({});
        setFeedback(null);
    }

    function handleChange(value, name) {

        if (
            operationLock.current ||
            controlsDisabled
        ) return;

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

        setFeedback(null);
    }

    function handleCancelEditor() {

        if (operationLock.current || busy) return;

        if (dirty) {
            setConfirmation({
                type: "discard",
            });

            return;
        }

        closeEditor();
    }


    // ========================================================
    // ERROR AND REFRESH HANDLING
    // ========================================================

    function reportFailure(caughtError, operation) {

        const details = getCMSErrorDetails(
            caughtError,
            { operation }
        );

        setFieldErrors(details.fieldErrors);

        if (requiresRefresh(details)) {
            setRefreshRequired(true);
        }

        if (AUTH_ERRORS.includes(details.code)) {
            setAccessBlocked(true);
        }

        setFeedback({
            type:
                details.outcomeUncertain ||
                details.mutationCommitted
                    ? "warning"
                    : "error",

            title: details.mutationCommitted
                ? "Database change confirmed"
                : "Operation could not be completed",

            message: details.message,
        });
    }

    async function refreshAfterMutation(message) {

        if (!mountedRef.current) return;

        setRefreshRequired(true);

        const result = await refresh();

        if (!mountedRef.current) return;

        if (result.ok) {

            setRefreshRequired(false);
            setAccessBlocked(false);

            setFeedback({
                type: "success",
                title: "Success",
                message,
            });

            return;
        }

        if (AUTH_ERRORS.includes(result.error?.code)) {
            setAccessBlocked(true);
        }

        setFeedback({
            type: "warning",
            title: "Database change saved",
            message:
                `${message} Refresh the records to verify ` +
                "the latest database state.",
        });
    }


    // ========================================================
    // CREATE AND UPDATE
    // ========================================================

    async function handleSubmit(event) {

        event.preventDefault();

        if (
            !editor ||
            operationLock.current ||
            controlsDisabled ||
            (editor.mode === "edit" && !dirty)
        ) return;

        const config = RESOURCE_CONFIG[editor.type];
        const isEdit = editor.mode === "edit";
        const operation = isEdit ? "update" : "create";

        operationLock.current = true;

        setSubmitting(true);
        setFieldErrors({});
        setFeedback(null);

        try {

            const payload = config.validate(
                isEdit
                    ? getChanges(values, editor.baseline)
                    : values,
                {
                    mode: isEdit ? "update" : "create",
                    current: editor.record,
                }
            );

            if (isEdit) {

                await config.update(
                    editor.record.id,
                    payload,
                    {
                        expectedUpdatedAt:
                            editor.record.updated_at,
                    }
                );

            } else {

                await config.create(payload);
            }

            if (!mountedRef.current) return;

            closeEditor();

            await refreshAfterMutation(
                `${config.label} record ${
                    isEdit ? "updated" : "created"
                } successfully.`
            );

        } catch (caughtError) {

            if (mountedRef.current) {
                reportFailure(caughtError, operation);
            }

        } finally {

            operationLock.current = false;

            if (mountedRef.current) {
                setSubmitting(false);
            }
        }
    }


    // ========================================================
    // DELETE
    // ========================================================

    function requestDelete(type, record) {

        if (
            operationLock.current ||
            controlsDisabled
        ) return;

        setConfirmation({
            type: "delete",
            recordType: type,
            record,
        });
    }

    async function handleDelete() {

        if (
            confirmation?.type !== "delete" ||
            operationLock.current ||
            controlsDisabled
        ) return;

        const { recordType, record } = confirmation;
        const config = RESOURCE_CONFIG[recordType];

        operationLock.current = true;

        setSubmitting(true);
        setFeedback(null);

        try {

            await config.remove(
                record.id,
                {
                    expectedUpdatedAt:
                        record.updated_at,
                }
            );

            if (!mountedRef.current) return;

            setConfirmation(null);

            await refreshAfterMutation(
                `${config.label} record deleted successfully.`
            );

        } catch (caughtError) {

            if (mountedRef.current) {
                reportFailure(caughtError, "delete");
                setConfirmation(null);
            }

        } finally {

            operationLock.current = false;

            if (mountedRef.current) {
                setSubmitting(false);
            }
        }
    }


    // ========================================================
    // MANUAL REFRESH
    // ========================================================

    async function reloadRecords() {

        if (operationLock.current || busy) return;

        operationLock.current = true;

        setSubmitting(true);
        setFeedback(null);

        try {

            const result = await refresh();

            if (!mountedRef.current) return;

            if (result.ok) {

                closeEditor();

                setRefreshRequired(false);
                setAccessBlocked(false);

                setFeedback({
                    type: "success",
                    title: "Records refreshed",
                    message:
                        "The latest education and training records have been loaded.",
                });

            } else {

                setRefreshRequired(true);

                if (AUTH_ERRORS.includes(result.error?.code)) {
                    setAccessBlocked(true);
                }

                setFeedback({
                    type: "error",
                    title: "Refresh failed",
                    message:
                        result.error?.message ??
                        "Unable to refresh records.",
                });
            }

        } catch (caughtError) {
            if (mountedRef.current) {
                const details = getCMSErrorDetails(
                    caughtError,
                    { operation: "read" }
                );

                setRefreshRequired(true);

                if (AUTH_ERRORS.includes(details.code)) {
                    setAccessBlocked(true);
                }

                setFeedback({
                    type: "error",
                    title: "Refresh failed",
                    message: details.message,
                });
            }
        } finally {

            operationLock.current = false;

            if (mountedRef.current) {
                setSubmitting(false);
            }
        }
    }

    function handleRefresh() {

        if (operationLock.current || busy) return;

        if (dirty) {

            setConfirmation({
                type: "refresh",
            });

            return;
        }

        void reloadRecords();
    }

    async function handleConfirmation() {

        if (confirmation?.type === "delete") {
            await handleDelete();
            return;
        }

        const type = confirmation?.type;

        setConfirmation(null);

        if (type === "discard") {
            closeEditor();
        }

        if (type === "refresh") {
            await reloadRecords();
        }
    }


    // ========================================================
    // TABLE CONFIGURATION
    // ========================================================

    const educationColumns = [
        {
            key: "degree",
            label: "Qualification",
            render: (record) => (
                <span className="font-medium text-white">
                    {record.degree}
                </span>
            ),
        },
        {
            key: "institution",
            label: "Institution",
        },
        {
            key: "location",
            label: "Location",
        },
        {
            key: "graduation_year",
            label: "Graduation year",
        },
        {
            key: "display_order",
            label: "Order",
        },
        {
            key: "is_published",
            label: "Publication",
            render: (record) => (
                <StatusBadge status={record.is_published} />
            ),
        },
    ];

    const trainingColumns = [
        {
            key: "title",
            label: "Training",
            render: (record) => (
                <span className="font-medium text-white">
                    {record.title}
                </span>
            ),
        },
        {
            key: "institution",
            label: "Institution",
        },
        {
            key: "start_date",
            label: "Start date",
        },
        {
            key: "end_date",
            label: "End date",
            render: (record) =>
                record.is_ongoing
                    ? "Present"
                    : record.end_date ?? "—",
        },
        {
            key: "is_ongoing",
            label: "Training status",
            render: (record) => (
                <StatusBadge
                    status={
                        record.is_ongoing
                            ? "ongoing"
                            : "completed"
                    }
                    label={
                        record.is_ongoing
                            ? "Ongoing"
                            : "Completed"
                    }
                />
            ),
        },
        {
            key: "display_order",
            label: "Order",
        },
        {
            key: "is_published",
            label: "Publication",
            render: (record) => (
                <StatusBadge status={record.is_published} />
            ),
        },
    ];

    const deleting = confirmation?.type === "delete";

    const EditorForm = editor?.type === "education"
        ? EducationForm
        : TrainingForm;


    // ========================================================
    // USER INTERFACE
    // ========================================================

    return (
        <div className="space-y-6">

            <PageHeader
                title="Education & Training Management"
                description="Manage academic qualifications and professional training."
                actionLabel={
                    editor
                        ? undefined
                        : activeTab === "education"
                            ? "Add education"
                            : "Add training"
                }
                actionIcon={Plus}
                actionDisabled={controlsDisabled}
                onAction={() => openEditor(activeTab)}
            >

                <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={busy}
                    className={BUTTON_STYLE}
                >
                    <RefreshCw
                        size={17}
                        className={
                            refreshing
                                ? "motion-safe:animate-spin"
                                : ""
                        }
                    />

                    Refresh records
                </button>

            </PageHeader>

            <OperationFeedback
                type="info"
                title="Portfolio CMS"
                message="Changes are saved to Supabase. The public portfolio will use these records after dynamic integration is implemented."
            />

            {feedback && (
                <OperationFeedback
                    {...feedback}
                    onDismiss={() => setFeedback(null)}
                />
            )}

            {error && (
                <OperationFeedback
                    type="warning"
                    title="Records could not be refreshed"
                    message={error.message}
                />
            )}

            {refreshRequired && (
                <OperationFeedback
                    type="warning"
                    title="Refresh required"
                    message="Refresh the records before performing another database operation."
                />
            )}

            {accessBlocked ? (

                <ErrorState
                    title="Access verification required"
                    message="Restore your administrator session and refresh the records."
                    onRetry={handleRefresh}
                    retrying={busy}
                />

            ) : (

                <>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

                        <StatCard
                            title="Education records"
                            value={education.length}
                            icon={GraduationCap}
                            color="cyan"
                            description="All academic qualifications"
                        />

                        <StatCard
                            title="Training records"
                            value={training.length}
                            icon={BookOpen}
                            color="violet"
                            description="All professional training"
                        />

                        <StatCard
                            title="Published records"
                            value={publishedCount}
                            icon={Globe}
                            color="emerald"
                            description="Records eligible for public display"
                        />

                    </div>

                    {editor ? (

                        <EditorForm
                            values={values}
                            fieldErrors={fieldErrors}
                            onChange={handleChange}
                            onSubmit={handleSubmit}
                            onCancel={handleCancelEditor}
                            submitting={submitting}
                            disabled={controlsDisabled}
                            mode={editor.mode}
                            dirty={
                                editor.mode === "create" ||
                                dirty
                            }
                        />

                    ) : (

                        <section className="space-y-5">

                            <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">

                                {[
                                    ["education", "Education"],
                                    ["training", "Training"],
                                ].map(([id, label]) => (

                                    <button
                                        key={id}
                                        type="button"
                                        aria-pressed={activeTab === id}
                                        disabled={busy}
                                        onClick={() => {
                                            setActiveTab(id);
                                            setSearch("");
                                            setPublicationFilter("");
                                            setTrainingFilter("");
                                        }}
                                        className={`
                                            rounded-xl px-4 py-2.5
                                            text-sm font-medium
                                            transition-colors
                                            ${
                                                activeTab === id
                                                    ? "bg-cyan-500/10 text-cyan-400"
                                                    : "text-slate-400 hover:bg-slate-800"
                                            }
                                        `}
                                    >
                                        {label}
                                    </button>

                                ))}

                            </div>

                            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">

                                <SearchBar
                                    value={search}
                                    onChange={setSearch}
                                    placeholder={
                                        activeTab === "education"
                                            ? "Search education..."
                                            : "Search training..."
                                    }
                                    label={
                                        activeTab === "education"
                                            ? "Search education"
                                            : "Search training"
                                    }
                                />

                                <select
                                    aria-label="Filter publication status"
                                    value={publicationFilter}
                                    onChange={(event) =>
                                        setPublicationFilter(
                                            event.target.value
                                        )
                                    }
                                    className="rounded-xl border border-slate-700 bg-[#080D18] px-4 py-2.5 text-sm text-slate-200"
                                >
                                    <option value="">
                                        All publication statuses
                                    </option>

                                    <option value="true">
                                        Published
                                    </option>

                                    <option value="false">
                                        Draft
                                    </option>

                                </select>

                                {activeTab === "training" && (

                                    <select
                                        aria-label="Filter training status"
                                        value={trainingFilter}
                                        onChange={(event) =>
                                            setTrainingFilter(
                                                event.target.value
                                            )
                                        }
                                        className="rounded-xl border border-slate-700 bg-[#080D18] px-4 py-2.5 text-sm text-slate-200"
                                    >
                                        <option value="">
                                            All training statuses
                                        </option>

                                        <option value="true">
                                            Ongoing
                                        </option>

                                        <option value="false">
                                            Completed
                                        </option>

                                    </select>

                                )}

                            </div>

                            <DataTable
                                columns={
                                    activeTab === "education"
                                        ? educationColumns
                                        : trainingColumns
                                }
                                rows={filteredRecords}
                                caption={
                                    activeTab === "education"
                                        ? "Academic qualifications"
                                        : "Professional training"
                                }
                                getRowLabel={(record) =>
                                    getRecordName(activeTab, record)
                                }
                                onEdit={(record) =>
                                    openEditor(activeTab, record)
                                }
                                onDelete={(record) =>
                                    requestDelete(activeTab, record)
                                }
                                disabled={controlsDisabled}
                                emptyTitle="No records found"
                                emptyDescription="Create a record or change your search and filters."
                            />

                        </section>

                    )}

                </>

            )}

            {confirmation && (

                <ConfirmDialog
                    open
                    variant={deleting ? "danger" : "warning"}
                    title={
                        deleting
                            ? `Delete ${confirmation.recordType}?`
                            : confirmation.type === "refresh"
                                ? "Refresh records?"
                                : "Discard changes?"
                    }
                    message={
                        deleting
                            ? `Permanently delete "${getRecordName(
                                confirmation.recordType,
                                confirmation.record
                            )}"? This action cannot be undone.`
                            : confirmation.type === "refresh"
                                ? "Refreshing will discard your unsaved changes if the refresh succeeds."
                                : "Your unsaved changes will be lost."
                    }
                    confirmLabel={
                        deleting
                            ? "Delete"
                            : confirmation.type === "refresh"
                                ? "Refresh"
                                : "Discard changes"
                    }
                    submitting={submitting}
                    onConfirm={handleConfirmation}
                    onCancel={() => setConfirmation(null)}
                />

            )}

        </div>
    );
}


// ============================================================
// PAGE ENTRY POINT
// ============================================================

export default function EducationManagement() {

    const resource = useCMSResource(
        fetchEducationData,
        {
            resourceKey: "admin-education",
        }
    );

    if (!resource.enabled) {
        return null;
    }

    if (resource.loading) {

        return (
            <LoadingState
                message="Loading education and training records..."
            />
        );
    }

    if (
        !resource.data ||
        AUTH_ERRORS.includes(resource.error?.code)
    ) {

        return (
            <div className="space-y-6">

                <PageHeader
                    title="Education & Training Management"
                    description="Manage academic qualifications and professional training."
                />

                <ErrorState
                    title="Unable to load education and training"
                    message={
                        resource.error?.message ??
                        "Education and training records are unavailable."
                    }
                    onRetry={resource.refresh}
                    retrying={resource.refreshing}
                />

            </div>
        );
    }

    return <EducationWorkspace resource={resource} />;
}
