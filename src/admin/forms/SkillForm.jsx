
import { Code2 } from "lucide-react";

import FormField from "../components/common/FormField";
import FormActions from "../components/common/FormActions";
import OperationFeedback from "../components/common/OperationFeedback";

export default function SkillForm({
    values,
    categories = [],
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

    const categoryOptions = [
        ...categories.map((category) => ({
            value: category.id,
            label: category.is_published
                ? category.name
                : `${category.name} (Draft)`,
        })),
    ];

    const selectedCategory = categories.find(
        (category) => category.id === values.category_id
    );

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
                        <Code2 size={22} />
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold text-white">
                            {mode === "edit"
                                ? "Edit skill"
                                : "Create skill"}
                        </h2>

                        <p className="text-sm text-slate-400">
                            Manage individual technical skills.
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

                {categories.length === 0 && (
                    <div className="mb-5">
                        <OperationFeedback
                            type="warning"
                            title="No categories available"
                            message="Create a skill category before adding skills."
                        />
                    </div>
                )}

                <div className="grid gap-5 md:grid-cols-2">

                    <FormField
                        label="Skill name"
                        name="name"
                        value={values.name}
                        onChange={onChange}
                        error={fieldErrors.name}
                        placeholder="e.g. Python"
                        required
                        disabled={busy}
                    />

                    <FormField
                        label="Skill category"
                        name="category_id"
                        type="select"
                        value={values.category_id}
                        options={categoryOptions}
                        onChange={onChange}
                        error={fieldErrors.category_id}
                        required
                        disabled={busy || categories.length === 0}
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
                        required
                        helpText="Lower numbers appear first."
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

                {values.is_published &&
                    selectedCategory &&
                    !selectedCategory.is_published && (
                        <div className="mt-5">
                            <OperationFeedback
                                type="warning"
                                title="Parent category is unpublished"
                                message="This skill remains hidden from the public portfolio until its category is published and the skill itself is published."
                            />
                        </div>
                    )}

            </section>

            <FormActions
                onCancel={onCancel}
                cancelLabel="Cancel"
                submitting={submitting}
                disabled={
                    disabled ||
                    !dirty ||
                    categories.length === 0
                }
                submitLabel={
                    mode === "edit"
                        ? "Save changes"
                        : "Create skill"
                }
                submittingLabel={
                    mode === "edit"
                        ? "Saving changes..."
                        : "Creating skill..."
                }
            />

        </form>
    );
}
