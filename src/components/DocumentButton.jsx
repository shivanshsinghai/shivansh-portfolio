import { useRef, useState } from "react";

import {
    getPublicResumeUrl,
    getPublicBookUrl,
} from "../services/public/documentService";

export default function DocumentButton({
    document,
    documentType = "resume",
    download,
    className,
    children,
    onClick,
}) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const busyRef = useRef(false);

    async function handleOpen() {
        if (busyRef.current) return;

        busyRef.current = true;
        setLoading(true);
        setError("");

        let tab = null;

        try {
            if (!["resume", "book"].includes(documentType)) throw new Error("Invalid document type.");
            if (download && documentType === "book" && document?.allow_download !== true) throw new Error("Direct download is disabled.");
            if (!download) {
                tab = window.open("about:blank", "_blank");
            if (!tab) {
                throw new Error("Please allow pop-ups and try again.");
            }

            tab.opener = null;
            tab.document.title = "Opening document";
            tab.document.body.textContent = "Loading document...";
            }

            const url = documentType === "resume"
                ? await getPublicResumeUrl(document)
                : await getPublicBookUrl(document);

            if (download) {
                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error("Document download failed.");
                }

                const blob = await response.blob();
                const objectUrl = URL.createObjectURL(blob);

                try {
                    const link = window.document.createElement("a");

                    link.href = objectUrl;
                    link.download = typeof download === "string"
                        ? download
                        : documentType === "book" ? "Book.pdf" : "Resume.pdf";

                    window.document.body.appendChild(link);
                    link.click();
                    link.remove();
                } finally {
                    setTimeout(
                        () => URL.revokeObjectURL(objectUrl),
                        60000
                    );
                }

                tab?.close();
            } else {
                tab.location.replace(url);
            }

            onClick?.();

        } catch (caught) {
            tab?.close();

            setError(
                caught.message || "Unable to open document."
            );
        } finally {
            busyRef.current = false;
            setLoading(false);
        }
    }

    return (
        <>
            <button
                type="button"
                className={className}
                disabled={loading}
                aria-busy={loading}
                onClick={handleOpen}
            >
                {loading ? "Loading..." : children}
            </button>

            {error && (
                <span
                    role="alert"
                    className="text-xs text-red-400"
                >
                    {error}
                </span>
            )}
        </>
    );
}
