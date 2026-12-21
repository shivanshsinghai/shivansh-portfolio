
import { GraduationCap } from "lucide-react";

import FormField from "../components/common/FormField";
import FormActions from "../components/common/FormActions";
import OperationFeedback from "../components/common/OperationFeedback";

export default function EducationForm({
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
                        <GraduationCap size={22} />
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold text-white">
                            {mode === "edit"
                                ? "Edit education"
                                : "Add education"}
                        </h2>

                        <p className="text-sm text-slate-400">
                            Manage your academic qualifications.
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
                        label="Degree / Qualification"
                        name="degree"
                        value={values.degree}
                        onChange={onChange}
                        error={fieldErrors.degree}
                        placeholder="e.g. Bachelor of Computer Applications"
                        required
                        disabled={busy}
                    />

                    <FormField
                        label="Institution"
                        name="institution"
                        value={values.institution}
                        onChange={onChange}
                        error={fieldErrors.institution}
                        placeholder="e.g. Manipal University Jaipur"
                        required
                        disabled={busy}
                    />

                    <FormField
                        label="Location"
                        name="location"
                        value={values.location}
                        onChange={onChange}
                        error={fieldErrors.location}
                        placeholder="e.g. Jaipur, India"
                        disabled={busy}
                    />

                    <FormField
                        label="Graduation year"
                        name="graduation_year"
                        type="number"
                        value={values.graduation_year}
                        onChange={onChange}
                        error={fieldErrors.graduation_year}
                        placeholder="e.g. 2026"
                        min={1900}
                        max={2200}
                        step={1}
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
                        : "Add education"
                }
                submittingLabel={
                    mode === "edit"
                        ? "Saving changes..."
                        : "Adding education..."
                }
            />

        </form>
    );
}
