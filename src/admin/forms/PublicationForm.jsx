import { BookOpen } from "lucide-react";

import FormField from "../components/common/FormField";
import FormActions from "../components/common/FormActions";
import OperationFeedback from "../components/common/OperationFeedback";

export default function PublicationForm({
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

  const fields = [
    {
      name: "title",
      label: "Publication Title",
      required: true,
      placeholder: "Enter publication title",
    },
    {
      name: "subtitle",
      label: "Subtitle",
      placeholder: "Enter subtitle",
    },
    {
      name: "author",
      label: "Author",
      required: true,
      placeholder: "Enter author name",
    },
    {
      name: "category",
      label: "Category",
      placeholder: "e.g. Personal Development",
    },
    {
      name: "publication_type",
      label: "Publication Type",
      required: true,
      placeholder: "e.g. Book",
    },
    {
      name: "publication_date",
      label: "Publication Date",
      type: "date",
    },
    {
      name: "genre",
      label: "Genre",
      placeholder: "e.g. Non-fiction",
    },
    {
      name: "chapters",
      label: "Number of Chapters",
      type: "number",
      min: 1,
      max: 2147483647,
      step: 1,
    },
    {
      name: "pages",
      label: "Number of Pages",
      type: "number",
      min: 1,
      max: 2147483647,
      step: 1,
    },
    {
      name: "display_order",
      label: "Display Order",
      type: "number",
      min: 0,
      max: 2147483647,
      step: 1,
      required: true,
    },
  ];

  const contentFields = [
    {
      name: "description",
      label: "Description",
      type: "textarea",
      rows: 6,
      placeholder: "Enter publication description",
      helpText: "Separate paragraphs with a blank line.",
    },
    {
      name: "themes",
      label: "Themes",
      type: "textarea",
      rows: 3,
      placeholder: "Discipline, Ambition, Personal Growth",
      helpText: "Separate themes with commas or new lines.",
    },
  ];

  const assetFields = [
    {
      name: "cover_image_url",
      label: "Cover Image URL",
      placeholder: "/images/book-cover.webp",
      helpText: "Use an approved local asset path or HTTP(S) URL.",
    },
    {
      name: "pdf_url",
      label: "PDF URL",
      placeholder: "/documents/book.pdf",
      helpText: "Use an approved local document path or HTTP(S) URL.",
    },
    {
      name: "download_filename",
      label: "Download Filename",
      placeholder: "my-book.pdf",
    },
  ];

  const accessFields = [
    {
      name: "is_free",
      label: "Free Publication",
      type: "checkbox",
      helpText: "Mark this publication as freely available.",
    },
    {
      name: "allow_download",
      label: "Allow Download",
      type: "checkbox",
      helpText: "Control whether the public interface offers a download.",
    },
    {
      name: "is_published",
      label: "Published",
      type: "checkbox",
      helpText: "Make this record eligible for public display.",
    },
  ];

  const renderField = (field) => (
    <FormField
      key={field.name}
      {...field}
      value={values[field.name]}
      error={fieldErrors[field.name]}
      onChange={onChange}
      disabled={busy}
    />
  );

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 sm:p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-400">
          <BookOpen size={22} />
        </div>

        <div>
          <h2 className="text-xl font-semibold text-slate-100">
            {isEditing ? "Edit Publication" : "Add Publication"}
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Manage publication details, content and access settings.
          </p>
        </div>
      </div>

      <form
        onSubmit={onSubmit}
        noValidate
        aria-busy={submitting}
        className="space-y-8"
      >
        {fieldErrors._form && (
          <OperationFeedback
            type="error"
            title="Validation failed"
            message={fieldErrors._form}
          />
        )}

        <div className="space-y-4">
          <h3 className="font-semibold text-slate-200">
            Publication Details
          </h3>

          <div className="grid gap-4 md:grid-cols-2">
            {fields.map(renderField)}
          </div>
        </div>

        <div className="space-y-4 border-t border-slate-800 pt-6">
          <h3 className="font-semibold text-slate-200">
            Description and Themes
          </h3>

          {contentFields.map(renderField)}
        </div>

        <div className="space-y-4 border-t border-slate-800 pt-6">
          <h3 className="font-semibold text-slate-200">
            Cover Image and PDF
          </h3>

          <div className="grid gap-4 md:grid-cols-2">
            {assetFields.map(renderField)}
          </div>
        </div>

        <div className="space-y-4 border-t border-slate-800 pt-6">
          <h3 className="font-semibold text-slate-200">
            Access and Publication Settings
          </h3>

          <div className="grid gap-4 md:grid-cols-2">
            {accessFields.map(renderField)}
          </div>
        </div>

        <OperationFeedback
          type="info"
          title="Publication access"
          message="Free access and download settings control publication metadata. They do not restrict direct access to publicly hosted PDF files."
        />

        <OperationFeedback
          type="info"
          title="Public portfolio integration"
          message="Changes are saved to Supabase. The public portfolio will reflect these changes after dynamic data integration is implemented."
        />

        <FormActions
          onCancel={onCancel}
          submitting={submitting}
          disabled={disabled || !dirty}
          submitLabel={
            isEditing ? "Save Changes" : "Create Publication"
          }
          submittingLabel="Saving Publication..."
          cancelLabel="Cancel"
        />
      </form>
    </section>
  );
}