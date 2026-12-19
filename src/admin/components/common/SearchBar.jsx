
import { useId } from "react";

import {
    Search,
    X,
} from "lucide-react";

export default function SearchBar({
    value = "",
    onChange,
    placeholder = "Search records...",
    label = "Search records",
    disabled = false,
}) {

    const inputId = useId();

    return (
        <div className="relative w-full sm:max-w-sm">

            <label htmlFor={inputId} className="sr-only">
                {label}
            </label>

            <Search
                size={18}
                aria-hidden="true"
                className="
                    pointer-events-none absolute left-3
                    top-1/2 -translate-y-1/2 text-slate-500
                "
            />

            <input
                id={inputId}
                type="search"
                value={value}
                onChange={(event) => onChange?.(event.target.value)}
                placeholder={placeholder}
                disabled={disabled}
                className="
                    w-full rounded-xl border border-slate-700
                    bg-[#080D18] py-2.5 pl-10 pr-10
                    text-sm text-slate-100
                    placeholder:text-slate-500
                    focus:border-cyan-500 focus:outline-none
                    focus:ring-2 focus:ring-cyan-500/20
                    disabled:cursor-not-allowed disabled:opacity-50
                    [&::-webkit-search-cancel-button]:appearance-none
                "
            />

            {value && !disabled && (

                <button
                    type="button"
                    onClick={() => onChange?.("")}
                    aria-label="Clear search"
                    className="
                        absolute right-2 top-1/2 -translate-y-1/2
                        rounded-lg p-1.5 text-slate-400
                        hover:bg-slate-800 hover:text-white
                        focus-visible:outline-2
                        focus-visible:outline-cyan-400
                    "
                >
                    <X size={16} aria-hidden="true" />
                </button>

            )}

        </div>
    );
}
