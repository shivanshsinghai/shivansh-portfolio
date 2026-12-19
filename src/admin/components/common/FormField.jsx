
import { useId } from "react";

export default function FormField({
    label,
    name,
    type = "text",
    value,
    onChange,
    error,
    required = false,
    disabled = false,
    readOnly = false,
    placeholder,
    helpText,
    options = [],
    rows = 4,
    min,
    max,
    step,
    maxLength,
    autoComplete,
}) {

    const id = useId();

    const errorId = `${id}-error`;

    const helpId = `${id}-help`;

    const describedBy = [
        helpText ? helpId : null,
        error ? errorId : null,
    ].filter(Boolean).join(" ") || undefined;

    const inputClassName = `
        w-full rounded-xl border bg-[#080D18]
        px-3.5 py-2.5 text-sm text-slate-100
        placeholder:text-slate-500
        focus:outline-none focus:ring-2
        disabled:cursor-not-allowed disabled:opacity-50
        ${
            error
                ? "border-red-500/60 focus:ring-red-500/20"
                : "border-slate-700 focus:border-cyan-500 focus:ring-cyan-500/20"
        }
    `;

    function handleChange(event) {

        const nextValue = type === "checkbox"
            ? event.target.checked
            : event.target.value;

        onChange?.(nextValue, name);
    }

    const commonProps = {

        id,
        name,
        required,
        disabled,
        onChange: handleChange,
        "aria-invalid": Boolean(error),
        "aria-describedby": describedBy,
    };

    return (
        <div className="space-y-2">

            {type === "checkbox" ? (

                <div className="flex items-start gap-3">

                    <input
                        {...commonProps}
                        type="checkbox"
                        checked={value === true}
                        disabled={disabled || readOnly}
                        className="
                            mt-0.5 h-4 w-4 shrink-0
                            accent-cyan-500
                            focus-visible:outline-2
                            focus-visible:outline-cyan-400
                            disabled:cursor-not-allowed
                        "
                    />

                    <label
                        htmlFor={id}
                        className="text-sm font-medium text-slate-200"
                    >
                        {label}

                        {required && (
                            <span aria-hidden="true" className="ml-1 text-red-400">
                                *
                            </span>
                        )}

                    </label>

                </div>

            ) : (

                <>

                    <label
                        htmlFor={id}
                        className="block text-sm font-medium text-slate-200"
                    >

                        {label}

                        {required && (
                            <span aria-hidden="true" className="ml-1 text-red-400">
                                *
                            </span>
                        )}

                    </label>

                    {type === "textarea" ? (

                        <textarea
                            {...commonProps}
                            value={value ?? ""}
                            rows={rows}
                            readOnly={readOnly}
                            placeholder={placeholder}
                            maxLength={maxLength}
                            className={`${inputClassName} resize-y`}
                        />

                    ) : type === "select" ? (

                        <select
                            {...commonProps}
                            value={value ?? ""}
                            disabled={disabled || readOnly}
                            className={inputClassName}
                        >

                            <option value="">
                                {placeholder ?? "Select an option"}
                            </option>

                            {options.map((option) => {

                                const item = typeof option === "string"
                                    ? { value: option, label: option }
                                    : option;

                                return (

                                    <option
                                        key={String(item.value)}
                                        value={item.value}
                                        disabled={item.disabled}
                                    >
                                        {item.label}
                                    </option>

                                );
                            })}

                        </select>

                    ) : (

                        <input
                            {...commonProps}
                            type={type}
                            value={value ?? ""}
                            readOnly={readOnly}
                            placeholder={placeholder}
                            min={min}
                            max={max}
                            step={step}
                            maxLength={maxLength}
                            autoComplete={autoComplete}
                            className={inputClassName}
                        />

                    )}

                </>

            )}

            {helpText && (

                <p
                    id={helpId}
                    className="text-xs leading-relaxed text-slate-500"
                >
                    {helpText}
                </p>

            )}

            {error && (

                <p
                    id={errorId}
                    className="text-xs font-medium text-red-400"
                >
                    {error}
                </p>

            )}

        </div>
    );
}
