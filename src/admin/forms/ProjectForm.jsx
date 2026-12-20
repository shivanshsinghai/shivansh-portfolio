import { FolderKanban } from "lucide-react";

import FormField from "../components/common/FormField";
import FormActions from "../components/common/FormActions";
import OperationFeedback from "../components/common/OperationFeedback";


export default function ProjectForm({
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
    const isGitHub = values.source_type === "github";

    return (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 sm:p-6">

            <div className="mb-6 flex items-center gap-3">

                <div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-400">
                    <FolderKanban size={24} />
                </div>

                <div>
                    <h2 className="text-xl font-semibold text-white">
                        {isEditing ? "Edit Project" : "Add Project"}
                    </h2>

                    <p className="mt-1 text-sm text-slate-400">
                        Manage portfolio projects, technologies and visibility.
                    </p>
                </div>

            </div>

            <form
                onSubmit={onSubmit}
                noValidate
                aria-busy={submitting}
            >

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    <FormField
                        label="Project Title"
                        name="title"
                        value={values.title}
                        onChange={onChange}
                        error={fieldErrors.title}
                        placeholder="e.g. AI-Powered Resume Optimizer"
                        required
                        disabled={busy}
                    />

                    <FormField
                        label="Project Source"
                        name="source_type"
                        value={isGitHub ? "GitHub" : "Manual"}
                        readOnly
                        disabled={busy}
                        error={fieldErrors.source_type}
                        helpText="Project source cannot be changed here."
                    />

                    {isGitHub && (
                        <div className="md:col-span-2">

                            <FormField
                                label="GitHub Repository ID"
                                name="github_repo_id"
                                value={values.github_repo_id ?? ""}
                                readOnly
                                disabled={busy}
                                error={fieldErrors.github_repo_id}
                                helpText="Repository identity is managed separately."
                            />

                        </div>
                    )}

                    <div className="md:col-span-2">

                        <FormField
                            label="Description"
                            name="description"
                            type="textarea"
                            value={values.description}
                            onChange={onChange}
                            error={fieldErrors.description}
                            placeholder="Describe the project, its purpose and key features."
                            rows={5}
                            disabled={busy}
                        />

                    </div>

                    <FormField
                        label="GitHub URL"
                        name="github_url"
                        type="url"
                        value={values.github_url}
                        onChange={onChange}
                        error={fieldErrors.github_url}
                        placeholder="https://github.com/username/repository"
                        disabled={busy}
                    />

                    <FormField
                        label="Live Demo URL"
                        name="demo_url"
                        type="url"
                        value={values.demo_url}
                        onChange={onChange}
                        error={fieldErrors.demo_url}
                        placeholder="https://example.com"
                        disabled={busy}
                    />

                    <div className="md:col-span-2">

                        <FormField
                            label="Project Image URL"
                            name="image_url"
                            value={values.image_url}
                            onChange={onChange}
                            error={fieldErrors.image_url}
                            placeholder="/images/project.webp"
                            helpText="Use an HTTP(S) URL or an approved local asset path."
                            disabled={busy}
                        />

                    </div>

                    <FormField
                        label="Programming Language"
                        name="language"
                        value={values.language}
                        onChange={onChange}
                        error={fieldErrors.language}
                        placeholder="e.g. Python"
                        disabled={busy}
                    />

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

                    <div className="md:col-span-2">

                        <FormField
                            label="Technologies"
                            name="technologies"
                            type="textarea"
                            value={values.technologies}
                            onChange={onChange}
                            error={fieldErrors.technologies}
                            placeholder="Python, Pandas, NumPy, Scikit-learn"
                            helpText="Separate technologies using commas or new lines."
                            rows={3}
                            disabled={busy}
                        />

                    </div>

                    <FormField
                        label="Featured Project"
                        name="is_featured"
                        type="checkbox"
                        value={values.is_featured}
                        onChange={onChange}
                        error={fieldErrors.is_featured}
                        helpText="Mark this project for additional prominence."
                        disabled={busy}
                    />

                    <FormField
                        label="Publish Project"
                        name="is_published"
                        type="checkbox"
                        value={values.is_published}
                        onChange={onChange}
                        error={fieldErrors.is_published}
                        helpText="Include this project in published portfolio data."
                        disabled={busy}
                    />

                </div>

                {fieldErrors._form && (
                    <div className="mt-6">
                        <OperationFeedback
                            type="error"
                            title="Validation failed"
                            message={fieldErrors._form}
                        />
                    </div>
                )}

                {isGitHub && (
                    <div className="mt-6">

                        <OperationFeedback
                            type="info"
                            title="GitHub-linked project"
                            message="GitHub-linked projects cannot be deleted through the CMS. Unpublish the project instead."
                        />

                    </div>
                )}

                <div className="mt-6">

                    <OperationFeedback
                        type="info"
                        title="Public portfolio integration"
                        message="Project visibility and featured settings are saved in the database. They will affect the public portfolio after dynamic data integration is completed."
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
                                : "Create Project"
                        }
                        submittingLabel={
                            isEditing
                                ? "Saving Changes..."
                                : "Creating Project..."
                        }
                    />

                </div>

            </form>

        </section>
    );
}
