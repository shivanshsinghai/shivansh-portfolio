
import { Layers } from "lucide-react";

import FormField from "../components/common/FormField";
import FormActions from "../components/common/FormActions";
import OperationFeedback from "../components/common/OperationFeedback";

import { CATEGORY_THEMES } from "../../utils/cmsValidation";

const THEME_OPTIONS = CATEGORY_THEMES.map((theme) => ({
    value: theme,
    label: theme.charAt(0).toUpperCase() + theme.slice(1),
}));

export default function SkillCategoryForm({
    values,
    fieldErrors = {},
    onChange,
    onSubmit,
    onCancel,
    submitting = false,
    disabled = false,
    mode = "create",
    dirty = true,
}) {
    const busy = submitting || disabled;

    return (
        <form
            onSubmit={onSubmit}
            noValidate
            aria-busy={submitting}
            className="space-y-6"
        >
            <section className="rounded-2xl border border-slate-800 bg-[#0D1424] p-5 sm:p-6">

                <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-400">
                        <Layers size={22} />
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold text-white">
                            {mode === "edit"
                                ? "Edit category"
                                : "Create category"}
                        </h2>

                        <p className="text-sm text-slate-400">
                            Configure a group of related skills.
                        </p>
                    </div>
                </div>

                {fieldErrors._form && (
                    <div className="mb-5">
                        <OperationFeedback
                            type="error"
                            title="Validation failed"
                            message={fieldErrors._form}
                        />
                    </div>
                )}

                <div className="grid gap-5 md:grid-cols-2">

                    <FormField
                        label="Category name"
                        name="name"
                        value={values.name}
                        onChange={onChange}
                        error={fieldErrors.name}
                        placeholder="e.g. Data Science"
                        required
                        disabled={busy}
                    />

                    <FormField
                        label="Category icon"
                        name="icon"
                        value={values.icon}
                        onChange={onChange}
                        error={fieldErrors.icon}
                        placeholder="e.g. </>"
                        helpText="Text or symbol representing the category."
                        required
                        disabled={busy}
                    />

                    <FormField
                        label="Category theme"
                        name="theme"
                        type="select"
                        value={values.theme}
                        options={THEME_OPTIONS}
                        onChange={onChange}
                        error={fieldErrors.theme}
                        required
                        disabled={busy}
                    />

                    <FormField
                        label="Display order"
                        name="display_order"
                        type="number"
                        value={values.display_order}
                        onChange={onChange}
                        error={fieldErrors.display_order}
                        min={0}
                        max={2147483647}
                        step={1}
                        helpText="Lower numbers appear first."
                        required
                        disabled={busy}
                    />

                    <FormField
                        label="Currently learning"
                        name="is_learning"
                        type="checkbox"
                        value={values.is_learning}
                        onChange={onChange}
                        error={fieldErrors.is_learning}
                        helpText="Mark this category as currently being learned."
                        disabled={busy}
                    />

                    <FormField
                        label="Published"
                        name="is_published"
                        type="checkbox"
                        value={values.is_published}
                        onChange={onChange}
                        error={fieldErrors.is_published}
                        helpText="Controls visibility on the public portfolio."
                        disabled={busy}
                    />

                </div>
            </section>

            <FormActions
                onCancel={onCancel}
                cancelLabel="Cancel"
                submitting={submitting}
                disabled={disabled || !dirty}
                submitLabel={
                    mode === "edit"
                        ? "Save changes"
                        : "Create category"
                }
                submittingLabel={
                    mode === "edit"
                        ? "Saving changes..."
                        : "Creating category..."
                }
            />
        </form>
    );
}
