import { useUnsavedChanges } from "../../../hooks/useUnsavedChanges";


import { useEffect, useRef, useState } from "react";

import {
    Layers,
    Code2,
    Globe,
    RefreshCw,
    Plus,
} from "lucide-react";

import useCMSResource from "../../../hooks/useCMSResource";

import {
    getCategories,
    getSkills,
    createCategory,
    updateCategory,
    deleteCategory,
    createSkill,
    updateSkill,
    deleteSkill,
} from "../../../services/cms/skillsService";

import {
    validateSkillCategory,
    validateSkill,
} from "../../../utils/cmsValidation";

import {
    CMS_ERROR_CODES,
    getCMSErrorDetails,
} from "../../../utils/cmsErrors";

import SkillCategoryForm from "../../forms/SkillCategoryForm";
import SkillForm from "../../forms/SkillForm";

import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import DataTable from "../../components/common/DataTable";
import SearchBar from "../../components/common/SearchBar";
import StatusBadge from "../../components/common/StatusBadge";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import OperationFeedback from "../../components/common/OperationFeedback";
import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";

const EMPTY_CATEGORY = {
    name: "",
    icon: "</>",
    theme: "cyan",
    display_order: "0",
    is_learning: false,
    is_published: false,
};

const EMPTY_SKILL = {
    name: "",
    category_id: "",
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

const BUTTON_STYLE = `
    inline-flex items-center justify-center gap-2
    rounded-xl border border-slate-700
    px-4 py-2.5 text-sm font-medium text-slate-300
    hover:bg-slate-800 hover:text-white
    focus-visible:outline-2 focus-visible:outline-cyan-400
    disabled:cursor-not-allowed disabled:opacity-50
`;

async function fetchSkillsData({ signal } = {}) {
    const [categories, skills] = await Promise.all([
        getCategories({ signal }),
        getSkills({ signal }),
    ]);

    return { categories, skills };
}

function createValues(type, record = null) {
    const defaults =
        type === "category"
            ? EMPTY_CATEGORY
            : EMPTY_SKILL;

    if (!record) {
        return { ...defaults };
    }

    return Object.fromEntries(
        Object.keys(defaults).map((field) => [
            field,
            field === "display_order"
                ? String(record[field] ?? 0)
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

function SkillsWorkspace({ resource }) {
    const { data, refresh, refreshing, error } = resource;

    const categories = data.categories;
    const skills = data.skills;

    const [activeTab, setActiveTab] = useState("categories");
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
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

    const categoryMap = new Map(
        categories.map((category) => [
            category.id,
            category,
        ])
    );

    const skillCounts = new Map();

    for (const skill of skills) {
        skillCounts.set(
            skill.category_id,
            (skillCounts.get(skill.category_id) ?? 0) + 1
        );
    }

    const publishedSkills = skills.filter(
        (skill) =>
            skill.is_published &&
            categoryMap.get(skill.category_id)?.is_published
    ).length;

    const query = search.trim().toLowerCase();

    const filteredCategories = categories.filter(
        (category) =>
            category.name.toLowerCase().includes(query)
    );

    const filteredSkills = skills.filter((skill) => {
        const categoryName =
            categoryMap.get(skill.category_id)?.name ?? "";

        const matchesSearch =
            skill.name.toLowerCase().includes(query) ||
            categoryName.toLowerCase().includes(query);

        const matchesCategory =
            !categoryFilter ||
            skill.category_id === categoryFilter;

        return matchesSearch && matchesCategory;
    });

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };
    }, []);

    useUnsavedChanges(dirty, submitting);

    function closeEditor() {
        setEditor(null);
        setValues({});
        setFieldErrors({});
    }

    function openEditor(type, record = null) {
        if (
            operationLock.current ||
            busy ||
            refreshRequired ||
            accessBlocked ||
            error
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
            busy ||
            refreshRequired ||
            accessBlocked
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

    async function handleSubmit(event) {
        event.preventDefault();

        if (
            !editor ||
            operationLock.current ||
            busy ||
            refreshRequired ||
            accessBlocked ||
            error ||
            (editor.mode === "edit" && !dirty)
        ) return;

        const isCategory = editor.type === "category";
        const isEdit = editor.mode === "edit";
        const operation = isEdit ? "update" : "create";

        operationLock.current = true;
        setSubmitting(true);
        setFieldErrors({});
        setFeedback(null);

        try {
            const validator = isCategory
                ? validateSkillCategory
                : validateSkill;

            const payload = validator(
                isEdit
                    ? getChanges(values, editor.baseline)
                    : values,
                {
                    mode: isEdit ? "update" : "create",
                    current: editor.record,
                }
            );

            if (isEdit) {
                const update = isCategory
                    ? updateCategory
                    : updateSkill;

                await update(
                    editor.record.id,
                    payload,
                    {
                        expectedUpdatedAt:
                            editor.record.updated_at,
                    }
                );
            } else {
                const create = isCategory
                    ? createCategory
                    : createSkill;

                await create(payload);
            }

            if (!mountedRef.current) return;

            closeEditor();

            await refreshAfterMutation(
                `${isCategory ? "Category" : "Skill"} ${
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

    function requestDelete(type, record) {
        if (
            operationLock.current ||
            busy ||
            refreshRequired ||
            accessBlocked ||
            error
        ) return;

        if (
            type === "category" &&
            (skillCounts.get(record.id) ?? 0) > 0
        ) {
            setFeedback({
                type: "warning",
                title: "Category contains skills",
                message:
                    "Remove or reassign its skills before deleting this category.",
            });

            return;
        }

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
            busy ||
            refreshRequired ||
            accessBlocked ||
            error
        ) return;

        const { recordType, record } = confirmation;

        operationLock.current = true;
        setSubmitting(true);
        setFeedback(null);

        try {
            const remove = recordType === "category"
                ? deleteCategory
                : deleteSkill;

            await remove(record.id, {
                expectedUpdatedAt: record.updated_at,
            });

            if (!mountedRef.current) return;

            setConfirmation(null);

            if (
                recordType === "category" &&
                categoryFilter === record.id
            ) {
                setCategoryFilter("");
            }

            await refreshAfterMutation(
                `${recordType === "category"
                    ? "Category"
                    : "Skill"} deleted successfully.`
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

                if (
                    categoryFilter &&
                    !result.data.categories.some(
                        (category) =>
                            category.id === categoryFilter
                    )
                ) {
                    setCategoryFilter("");
                }

                setFeedback({
                    type: "success",
                    title: "Records refreshed",
                    message:
                        "The latest skills and categories have been loaded.",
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

    const categoryColumns = [
        {
            key: "name",
            label: "Category",
            render: (category) => (
                <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-cyan-500/10 px-3 py-2 font-mono text-cyan-400">
                        {category.icon}
                    </span>

                    <span className="font-medium text-white">
                        {category.name}
                    </span>
                </div>
            ),
        },
        {
            key: "theme",
            label: "Theme",
            className: "capitalize",
        },
        {
            key: "skill_count",
            label: "Skills",
            render: (category) =>
                skillCounts.get(category.id) ?? 0,
        },
        {
            key: "is_learning",
            label: "Learning",
            render: (category) => (
                <StatusBadge
                    status={
                        category.is_learning
                            ? "learning"
                            : "completed"
                    }
                    label={
                        category.is_learning
                            ? "Learning"
                            : "Not learning"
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
            label: "Status",
            render: (category) => (
                <StatusBadge
                    status={category.is_published}
                />
            ),
        },
    ];

    const skillColumns = [
        {
            key: "name",
            label: "Skill",
            render: (skill) => (
                <span className="font-medium text-white">
                    {skill.name}
                </span>
            ),
        },
        {
            key: "category_id",
            label: "Category",
            render: (skill) =>
                categoryMap.get(skill.category_id)?.name ??
                "Unavailable category",
        },
        {
            key: "display_order",
            label: "Order",
        },
        {
            key: "is_published",
            label: "Status",
            render: (skill) => (
                <StatusBadge
                    status={skill.is_published}
                />
            ),
        },
        {
            key: "visibility",
            label: "Public eligibility",
            render: (skill) => {
                const visible =
                    skill.is_published &&
                    categoryMap.get(skill.category_id)
                        ?.is_published;

                return (
                    <StatusBadge
                        status={visible ? "active" : "hidden"}
                        label={visible ? "Eligible" : "Hidden"}
                    />
                );
            },
        },
    ];

    const controlsDisabled =
        busy ||
        refreshRequired ||
        accessBlocked ||
        Boolean(error);

    const deleting = confirmation?.type === "delete";

    return (
        <div className="space-y-6">

            <PageHeader
                title="Skills Management"
                description="Create, organize and maintain your technical skills and categories."
                actionLabel={
                    editor
                        ? undefined
                        : activeTab === "categories"
                            ? "Add category"
                            : "Add skill"
                }
                actionIcon={Plus}
                actionDisabled={
                    controlsDisabled ||
                    (
                        activeTab === "skills" &&
                        categories.length === 0
                    )
                }
                onAction={() =>
                    openEditor(
                        activeTab === "categories"
                            ? "category"
                            : "skill"
                    )
                }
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
                            title="Categories"
                            value={categories.length}
                            icon={Layers}
                            color="cyan"
                            description="All skill categories"
                        />

                        <StatCard
                            title="Total skills"
                            value={skills.length}
                            icon={Code2}
                            color="violet"
                            description="All technical skills"
                        />

                        <StatCard
                            title="Publication eligible"
                            value={publishedSkills}
                            icon={Globe}
                            color="emerald"
                            description="Published skills in published categories"
                        />

                    </div>

                    {editor ? (
                        editor.type === "category" ? (
                            <SkillCategoryForm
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
                            <SkillForm
                                values={values}
                                categories={categories}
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
                        )
                    ) : (
                        <section className="space-y-5">

                            <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">

                                {[
                                    ["categories", "Categories"],
                                    ["skills", "All skills"],
                                ].map(([id, label]) => (
                                    <button
                                        key={id}
                                        type="button"
                                        aria-pressed={activeTab === id}
                                        disabled={busy}
                                        onClick={() => {
                                            setActiveTab(id);
                                            setSearch("");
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

                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                                <SearchBar
                                    value={search}
                                    onChange={setSearch}
                                    placeholder={
                                        activeTab === "categories"
                                            ? "Search categories..."
                                            : "Search skills..."
                                    }
                                    label={
                                        activeTab === "categories"
                                            ? "Search categories"
                                            : "Search skills"
                                    }
                                />

                                {activeTab === "skills" && (
                                    <select
                                        aria-label="Filter skills by category"
                                        value={categoryFilter}
                                        onChange={(event) =>
                                            setCategoryFilter(
                                                event.target.value
                                            )
                                        }
                                        className="rounded-xl border border-slate-700 bg-[#080D18] px-4 py-2.5 text-sm text-slate-200"
                                    >
                                        <option value="">
                                            All categories
                                        </option>

                                        {categories.map((category) => (
                                            <option
                                                key={category.id}
                                                value={category.id}
                                            >
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                )}

                            </div>

                            {activeTab === "categories" ? (
                                <DataTable
                                    columns={categoryColumns}
                                    rows={filteredCategories}
                                    caption="Skill categories"
                                    onEdit={(record) =>
                                        openEditor("category", record)
                                    }
                                    onDelete={(record) =>
                                        requestDelete("category", record)
                                    }
                                    canDelete={(record) =>
                                        (skillCounts.get(record.id) ?? 0) === 0
                                    }
                                    disabled={controlsDisabled}
                                    emptyTitle="No categories found"
                                    emptyDescription="Create a category or change your search."
                                />
                            ) : (
                                <DataTable
                                    columns={skillColumns}
                                    rows={filteredSkills}
                                    caption="Technical skills"
                                    onEdit={(record) =>
                                        openEditor("skill", record)
                                    }
                                    onDelete={(record) =>
                                        requestDelete("skill", record)
                                    }
                                    disabled={controlsDisabled}
                                    emptyTitle="No skills found"
                                    emptyDescription="Create a skill or change your filters."
                                />
                            )}

                            {activeTab === "categories" && (
                                <p className="text-xs text-slate-500">
                                    Categories containing skills cannot
                                    be deleted. Remove or reassign
                                    their skills first.
                                </p>
                            )}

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
                            ? `Permanently delete "${confirmation.record.name}"? This action cannot be undone.`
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

export default function SkillsManagement() {
    const resource = useCMSResource(fetchSkillsData, {
        resourceKey: "admin-skills",
    });

    if (!resource.enabled) {
        return null;
    }

    if (resource.loading) {
        return (
            <LoadingState message="Loading skills and categories..." />
        );
    }

    if (
        !resource.data ||
        AUTH_ERRORS.includes(resource.error?.code)
    ) {
        return (
            <div className="space-y-6">

                <PageHeader
                    title="Skills Management"
                    description="Manage technical skills and categories."
                />

                <ErrorState
                    title="Unable to load skills"
                    message={
                        resource.error?.message ??
                        "Skills and categories are unavailable."
                    }
                    onRetry={resource.refresh}
                    retrying={resource.refreshing}
                />

            </div>
        );
    }

    return <SkillsWorkspace resource={resource} />;
}
