import { useEffect, useId, useRef, useState } from "react";

import {
    Upload,
    FileText,
    Image as ImageIcon,
    LoaderCircle,
    AlertCircle,
    CheckCircle,
} from "lucide-react";

import {
    getMediaConfig,
    validateMediaFile,
} from "../../../utils/mediaValidation";

import {
    uploadMedia,
} from "../../../services/cms/mediaService";


export default function MediaUpload({
    label = "Upload media",
    mediaType,
    onUploaded,
    onUploadStart,
    onUploadEnd,
    disabled = false,
}) {

    const inputId = useId();
    const inputRef = useRef(null);
    const busyRef = useRef(false);

    const config = getMediaConfig(mediaType);

    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState("");
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const isImage = config.isPublic;

    const acceptedTypes =
        Object.keys(config.types).join(",");

    const maxSizeMB =
        config.maxSize / (1024 * 1024);


    // IMAGE PREVIEW

useEffect(() => {
    return () => {
        if (preview) {
            URL.revokeObjectURL(preview);
        }
    };
}, [preview]);


    // FILE SELECTION

    function handleFileChange(event) {

        const selectedFile = event.target.files?.[0];

        setError("");
        setSuccess("");
        setFile(null);
        setPreview("");

        if (!selectedFile) {
            return;
        }

        try {

            validateMediaFile(
                selectedFile,
                mediaType
            );

            setFile(selectedFile);

            if (isImage) {
    setPreview(URL.createObjectURL(selectedFile));
}

        } catch (caught) {

            setError(
                caught.message ||
                "Invalid file."
            );

            event.target.value = "";
        }
    }


    // RESET SELECTED FILE

    function clearSelection() {

        setFile(null);
        setPreview("");

        if (inputRef.current) {
            inputRef.current.value = "";
        }
    }


    // UPLOAD HANDLER

    async function handleUpload() {

        if (
            !file ||
            disabled ||
            busyRef.current
        ) {
            return;
        }

        if (typeof onUploaded !== "function" || !onUploadStart?.()) return;

        busyRef.current = true;

        setUploading(true);
        setError("");
        setSuccess("");

        let uploadedMedia = null;

        try {


            uploadedMedia = await uploadMedia(
                file,
                mediaType
            );

            await onUploaded(uploadedMedia);

            setSuccess(
                "File uploaded. Save the form to apply changes."
            );

            clearSelection();

        } catch (caught) {

            if (uploadedMedia || caught.mutationCommitted) {

                setError(
                    "File uploaded, but the form could not be updated. " +
                    "Check storage before retrying."
                );

                clearSelection();

            } else if (caught.outcomeUncertain) {

                setError(
                    "Upload outcome is uncertain. " +
                    "Check storage before retrying."
                );

                clearSelection();

            } else {

                setError(
                    caught.message ||
                    "Unable to upload the file."
                );
            }

        } finally {

            busyRef.current = false;
            onUploadEnd?.();
            setUploading(false);
        }
    }


    return (

        <div className="space-y-3">

            <label
                htmlFor={inputId}
                className="block text-sm font-medium"
            >
                {label}
            </label>

            <div
                className="
                    rounded-xl border border-dashed
                    border-slate-500/40
                    bg-slate-500/5 p-4
                "
            >

                <div className="flex items-center gap-3">

                    {isImage ? (
                        <ImageIcon
                            size={22}
                            className="text-slate-400"
                        />
                    ) : (
                        <FileText
                            size={22}
                            className="text-slate-400"
                        />
                    )}

                    <div>

                        <p className="text-sm font-medium">
                            Select a file
                        </p>

                        <p className="text-xs text-slate-400">
                            {isImage
                                ? "JPG, PNG or WebP"
                                : "PDF document"}

                            {" · Maximum "}
                            {maxSizeMB} MB
                        </p>

                    </div>

                </div>

                <input
                    id={inputId}
                    ref={inputRef}
                    type="file"
                    accept={acceptedTypes}
                    disabled={disabled || uploading}
                    onChange={handleFileChange}
                    className="
                        mt-4 block w-full text-sm
                        file:mr-3 file:rounded-lg
                        file:border-0 file:bg-cyan-500/10
                        file:px-4 file:py-2
                        file:text-cyan-400
                        disabled:opacity-50
                    "
                />

                {file && (

                    <div className="mt-4 space-y-3">

                        {isImage && preview && (

                            <img
                                src={preview}
                                alt="Selected image preview"
                                className="
                                    h-32 max-w-full
                                    rounded-lg object-contain
                                "
                            />

                        )}

                        <div className="break-all text-sm">

                            <p>{file.name}</p>

                            <p className="text-xs text-slate-400">
                                {(file.size / 1024).toFixed(1)} KB
                            </p>

                        </div>

                        <div className="flex flex-wrap gap-2">

                            <button
                                type="button"
                                onClick={handleUpload}
                                disabled={disabled || uploading}
                                className="
                                    inline-flex items-center
                                    gap-2 rounded-lg
                                    bg-cyan-600 px-4 py-2
                                    text-sm font-medium text-white
                                    hover:bg-cyan-500
                                    disabled:opacity-50
                                "
                            >

                                {uploading ? (

                                    <LoaderCircle
                                        size={16}
                                        className="animate-spin"
                                    />

                                ) : (

                                    <Upload size={16} />

                                )}

                                {uploading
                                    ? "Uploading..."
                                    : "Upload file"}

                            </button>

                            <button
                                type="button"
                                onClick={clearSelection}
                                disabled={disabled || uploading}
                                className="
                                    rounded-lg border
                                    border-slate-500/30
                                    px-4 py-2 text-sm
                                    disabled:opacity-50
                                "
                            >
                                Cancel
                            </button>

                        </div>

                    </div>

                )}

            </div>

            {error && (

                <div
                    role="alert"
                    className="
                        flex items-start gap-2
                        rounded-lg bg-red-500/10
                        p-3 text-sm text-red-400
                    "
                >

                    <AlertCircle
                        size={17}
                        className="shrink-0"
                    />

                    <span>{error}</span>

                </div>

            )}

            {success && (

                <div
                    role="status"
                    className="
                        flex items-start gap-2
                        rounded-lg bg-emerald-500/10
                        p-3 text-sm text-emerald-400
                    "
                >

                    <CheckCircle
                        size={17}
                        className="shrink-0"
                    />

                    <span>{success}</span>

                </div>

            )}

        </div>

    );
}
