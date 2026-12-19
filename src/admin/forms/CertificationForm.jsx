import { Award } from "lucide-react";

import FormField from "../components/common/FormField";
import FormActions from "../components/common/FormActions";
import OperationFeedback from "../components/common/OperationFeedback";


export default function CertificationForm({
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
    const isEditing = mode === "edit";

    return (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 sm:p-6">

            <div className="mb-6 flex items-center gap-3">

                <div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-400">
                    <Award size={24} />
                </div>

                <div>
                    <h2 className="text-xl font-semibold text-white">
                        {isEditing
                            ? "Edit Certification"
                            : "Add Certification"}
                    </h2>

                    <p className="mt-1 text-sm text-slate-400">
                        Manage professional certifications and credentials.
                    </p>
                </div>

            </div>

            <form onSubmit={onSubmit} noValidate>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    <FormField
                        label="Certification Title"
                        name="title"
                        value={values.title}
                        onChange={onChange}
                        error={fieldErrors.title}
                        placeholder="e.g. Python for Data Science"
                        required
                        disabled={busy}
                    />

                    <FormField
                        label="Issuer"
                        name="issuer"
                        value={values.issuer}
                        onChange={onChange}
                        error={fieldErrors.issuer}
                        placeholder="e.g. IBM"
                        required
                        disabled={busy}
                    />

                    <FormField
                        label="Platform"
                        name="platform"
                        value={values.platform}
                        onChange={onChange}
                        error={fieldErrors.platform}
                        placeholder="e.g. Coursera"
                        disabled={busy}
                    />

                    <FormField
                        label="Issued Date"
                        name="issued_date"
                        type="date"
                        value={values.issued_date}
                        onChange={onChange}
                        error={fieldErrors.issued_date}
                        disabled={busy}
                    />

                    <FormField
                        label="Duration (Hours)"
                        name="duration_hours"
                        type="number"
                        value={values.duration_hours}
                        onChange={onChange}
                        error={fieldErrors.duration_hours}
                        min={0}
                        max={2147483647}
                        step={1}
                        placeholder="e.g. 40"
                        disabled={busy}
                    />

                    <FormField
                        label="Credential ID"
                        name="credential_id"
                        value={values.credential_id}
                        onChange={onChange}
                        error={fieldErrors.credential_id}
                        placeholder="Certificate identifier"
                        disabled={busy}
                    />

                    <div className="md:col-span-2">

                        <FormField
                            label="Credential URL"
                            name="credential_url"
                            type="url"
                            value={values.credential_url}
                            onChange={onChange}
                            error={fieldErrors.credential_url}
                            placeholder="https://example.com/verify"
                            helpText="Enter a valid certificate verification URL."
                            disabled={busy}
                        />

                    </div>

                    <div className="md:col-span-2">

                        <FormField
                            label="Description"
                            name="description"
                            type="textarea"
                            value={values.description}
                            onChange={onChange}
                            error={fieldErrors.description}
                            placeholder="Describe the certification and knowledge gained."
                            rows={4}
                            disabled={busy}
                        />

                    </div>

                    <div className="md:col-span-2">

                        <FormField
                            label="Skills"
                            name="skills"
                            type="textarea"
                            value={values.skills}
                            onChange={onChange}
                            error={fieldErrors.skills}
                            placeholder="Python, Pandas, NumPy, Machine Learning"
                            helpText="Separate skills using commas or new lines."
                            rows={3}
                            disabled={busy}
                        />

                    </div>

                    <FormField
                        label="Display Order"
                        name="display_order"
                        type="number"
                        value={values.display_order}
                        onChange={onChange}
                        error={fieldErrors.display_order}
                        min={0}
                        max={2147483647}
                        step={1}
                        disabled={busy}
                    />

                    <FormField
                        label="Publish Certification"
                        name="is_published"
                        type="checkbox"
                        value={values.is_published}
                        onChange={onChange}
                        error={fieldErrors.is_published}
                        helpText="Include this certification in published portfolio data."
                        disabled={busy}
                    />

                </div>

                <div className="mt-6">

                    <OperationFeedback
                        type="info"
                        title="Publication information"
                        message="Published certifications will become visible on the public portfolio after dynamic public data integration is completed."
                    />

                </div>

                <div className="mt-6 border-t border-slate-800 pt-6">

                    <FormActions
                        onCancel={onCancel}
                        submitting={submitting}
                        disabled={disabled || !dirty}
                        submitLabel={
                            isEditing
                                ? "Save Changes"
                                : "Create Certification"
                        }
                        submittingLabel={
                            isEditing
                                ? "Saving Changes..."
                                : "Creating Certification..."
                        }
                    />

                </div>

            </form>

        </section>
    );
}
