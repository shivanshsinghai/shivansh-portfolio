import { publicSupabase } from "../../lib/publicSupabaseClient";

import { validateMediaPath } from "../../utils/mediaValidation";

import { getSafeUrl } from "../../utils/cmsValidation";

const DOCUMENT_BUCKET = "portfolio-documents";

const SIGNED_URL_EXPIRY = 300;

async function createDocumentUrl(path, mediaType) {
    validateMediaPath(path, mediaType);

    const { data, error } = await publicSupabase.storage
        .from(DOCUMENT_BUCKET)
        .createSignedUrl(path, SIGNED_URL_EXPIRY);

    if (error || !data?.signedUrl) {
        throw new Error(
            "This document is currently unavailable."
        );
    }

    return data.signedUrl;
}

export async function getPublicResumeUrl(profile) {
    if (!profile || profile.is_published !== true) {
        throw new Error("Resume is unavailable.");
    }

    if (profile.resume_storage_path) {
        return createDocumentUrl(
            profile.resume_storage_path,
            "resume"
        );
    }

    const url = getSafeUrl(profile.resume_url, {
        allowLocal: true,
    });

    if (!url) {
        throw new Error("Resume is unavailable.");
    }

    return url;
}

export async function getPublicBookUrl(publication) {
    if (
        !publication ||
        publication.is_published !== true ||
        publication.is_free !== true
    ) {
        throw new Error("This book is unavailable.");
    }

    if (publication.pdf_storage_path) {
        return createDocumentUrl(
            publication.pdf_storage_path,
            "bookPDF"
        );
    }

    const url = getSafeUrl(publication.pdf_url, {
        allowLocal: true,
    });

    if (!url) {
        throw new Error("Book PDF is unavailable.");
    }

    return url;
}

export const documentService = Object.freeze({
    getPublicResumeUrl,
    getPublicBookUrl,
});