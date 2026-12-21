
import { BookOpen } from "lucide-react";

import FormField from "../components/common/FormField";
import FormActions from "../components/common/FormActions";
import OperationFeedback from "../components/common/OperationFeedback";

export default function TrainingForm({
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

    function handleOngoingChange(value) {
        onChange(value, "is_ongoing");

        if (value) {
            onChange("", "end_date");
        }
    }

    return (
        <form
            onSubmit={onSubmit}
            noValidate
            aria-busy={submitting}
            className="space-y-6"
        >
            <section className="rounded-2xl border border-slate-800 bg-[#0D1424] p-5 sm:p-6">

                <div className="mb-6 flex items-center gap-3">

                    <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
                        <BookOpen size={22} />
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold text-white">
                            {mode === "edit"
                                ? "Edit training"
                                : "Add training"}
                        </h2>

                        <p className="text-sm text-slate-400">
                            Manage professional courses and training.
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
                        label="Training title"
                        name="title"
                        value={values.title}
                        onChange={onChange}
                        error={fieldErrors.title}
                        placeholder="e.g. Data Science Training"
                        required
                        disabled={busy}
                    />

                    <FormField
                        label="Institution"
                        name="institution"
                        value={values.institution}
                        onChange={onChange}
                        error={fieldErrors.institution}
                        placeholder="e.g. PySpiders"
                        required
                        disabled={busy}
                    />

                    <FormField
                        label="Location"
                        name="location"
                        value={values.location}
                        onChange={onChange}
                        error={fieldErrors.location}
                        placeholder="e.g. Bengaluru, India"
                        disabled={busy}
                    />

                    <FormField
                        label="Start date"
                        name="start_date"
                        type="date"
                        value={values.start_date}
                        onChange={onChange}
                        error={fieldErrors.start_date}
                        required
                        disabled={busy}
                    />

                    <FormField
                        label="Currently ongoing"
                        name="is_ongoing"
                        type="checkbox"
                        value={values.is_ongoing}
                        onChange={handleOngoingChange}
                        error={fieldErrors.is_ongoing}
                        helpText="Enable if the training is not yet completed."
                        disabled={busy}
                    />

                    <FormField
                        label="End date"
                        name="end_date"
                        type="date"
                        value={values.end_date}
                        onChange={onChange}
                        error={fieldErrors.end_date}
                        min={values.start_date || undefined}
                        required={!values.is_ongoing}
                        disabled={busy || values.is_ongoing}
                        helpText={
                            values.is_ongoing
                                ? "Not required for ongoing training."
                                : "Required for completed training."
                        }
                    />

                    <div className="md:col-span-2">
                        <FormField
                            label="Description"
                            name="description"
                            type="textarea"
                            value={values.description}
                            onChange={onChange}
                            error={fieldErrors.description}
                            placeholder="Describe the training, technologies and practical experience."
                            rows={5}
                            disabled={busy}
                        />
                    </div>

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

            </section>

            <FormActions
                onCancel={onCancel}
                cancelLabel="Cancel"
                submitting={submitting}
                disabled={disabled || !dirty}
                submitLabel={
                    mode === "edit"
                        ? "Save changes"
                        : "Add training"
                }
                submittingLabel={
                    mode === "edit"
                        ? "Saving changes..."
                        : "Adding training..."
                }
            />

        </form>
    );
}
