
import {
    Pencil,
    Trash2,
} from "lucide-react";

import EmptyState from "./EmptyState";
import LoadingState from "./LoadingState";
import ErrorState from "./ErrorState";

const defaultGetRowId = (row) => row.id;

function formatCell(value) {

    if (value === null || value === undefined || value === "") {
        return "—";
    }

    if (typeof value === "boolean") {
        return value ? "Yes" : "No";
    }

    if (Array.isArray(value)) {
        return value.map(String).join(", ");
    }

    if (typeof value === "object") {
        return "—";
    }

    return String(value);
}

export default function DataTable({
    columns = [],
    rows = [],
    getRowId = defaultGetRowId,
    getRowLabel,
    onEdit,
    onDelete,
    canEdit = () => true,
    canDelete = () => true,
    loading = false,
    error = null,
    onRetry,
    disabled = false,
    caption = "CMS records",
    emptyTitle = "No records found",
    emptyDescription = "No matching records are available.",
}) {

    const hasEdit = typeof onEdit === "function";

    const hasDelete = typeof onDelete === "function";

    const hasActions = hasEdit || hasDelete;

    if (loading) {
        return <LoadingState />;
    }

    if (error) {
        return (
            <ErrorState
                message={
                    typeof error === "string"
                        ? error
                        : error.message ?? "Unable to load records."
                }
                onRetry={onRetry}
            />
        );
    }

    if (!rows.length) {
        return (
            <EmptyState
                title={emptyTitle}
                description={emptyDescription}
            />
        );
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0D1424]">

            <div
                role="region"
                aria-label={caption}
                tabIndex={0}
                className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-cyan-400"
            >

                <table className="w-full min-w-[600px] text-left text-sm">

                    <caption className="sr-only">
                        {caption}
                    </caption>

                    <thead className="border-b border-slate-800 bg-[#080D18]">

                        <tr>

                            {columns.map((column) => (

                                <th
                                    key={column.key}
                                    scope="col"
                                    className={`
                                        whitespace-nowrap px-5 py-4
                                        text-xs font-semibold uppercase
                                        tracking-wide text-slate-400
                                        ${column.className ?? ""}
                                    `}
                                >
                                    {column.label}
                                </th>

                            ))}

                            {hasActions && (

                                <th
                                    scope="col"
                                    className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-400"
                                >
                                    Actions
                                </th>

                            )}

                        </tr>

                    </thead>

                    <tbody className="divide-y divide-slate-800">

                        {rows.map((row) => {

                            const rowId = getRowId(row);

                            const rowLabel =
                                getRowLabel?.(row) ??
                                row.name ??
                                row.title ??
                                row.degree ??
                                rowId;

                            return (

                                <tr
                                    key={rowId}
                                    className="transition-colors hover:bg-slate-800/30"
                                >

                                    {columns.map((column) => (

                                        <td
                                            key={column.key}
                                            className={`
                                                max-w-sm break-words px-5 py-4
                                                align-middle text-slate-300
                                                ${column.className ?? ""}
                                            `}
                                        >

                                            {typeof column.render === "function"
                                                ? column.render(row)
                                                : formatCell(row[column.key])}

                                        </td>

                                    ))}

                                    {hasActions && (

                                        <td className="whitespace-nowrap px-5 py-4">

                                            <div className="flex justify-end gap-2">

                                                {hasEdit && (

                                                    <button
                                                        type="button"
                                                        onClick={() => onEdit(row)}
                                                        disabled={disabled || !canEdit(row)}
                                                        aria-label={`Edit ${rowLabel}`}
                                                        className="
                                                            rounded-lg border border-slate-700
                                                            p-2 text-slate-400
                                                            hover:border-cyan-500/30
                                                            hover:bg-cyan-500/10
                                                            hover:text-cyan-400
                                                            focus-visible:outline-2
                                                            focus-visible:outline-cyan-400
                                                            disabled:cursor-not-allowed
                                                            disabled:opacity-40
                                                        "
                                                    >
                                                        <Pencil size={16} aria-hidden="true" />
                                                    </button>

                                                )}

                                                {hasDelete && (

                                                    <button
                                                        type="button"
                                                        onClick={() => onDelete(row)}
                                                        disabled={disabled || !canDelete(row)}
                                                        aria-label={`Delete ${rowLabel}`}
                                                        className="
                                                            rounded-lg border border-slate-700
                                                            p-2 text-slate-400
                                                            hover:border-red-500/30
                                                            hover:bg-red-500/10
                                                            hover:text-red-400
                                                            focus-visible:outline-2
                                                            focus-visible:outline-red-400
                                                            disabled:cursor-not-allowed
                                                            disabled:opacity-40
                                                        "
                                                    >
                                                        <Trash2 size={16} aria-hidden="true" />
                                                    </button>

                                                )}

                                            </div>

                                        </td>

                                    )}

                                </tr>
                            );
                        })}

                    </tbody>

                </table>

            </div>

            <footer className="border-t border-slate-800 px-5 py-3 text-xs text-slate-500">

                {rows.length} {rows.length === 1 ? "record" : "records"}

            </footer>

        </div>
    );
}
