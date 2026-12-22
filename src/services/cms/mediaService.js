
import { supabase } from "../../lib/supabaseClient";

import { verifyCMSAccess } from "./skillsService";

import {
    validateMediaFile,
    validateFileSignature,
    createMediaPath,
    validateMediaPath,
} from "../../utils/mediaValidation";


// ============================================================
// SESSION VERIFICATION
// ============================================================

async function verifyMediaSession(initial, operation) {

    const latest = await verifyCMSAccess(operation);

    if (
        latest.userId !== initial.userId ||
        latest.accessToken !== initial.accessToken
    ) {
        throw new Error(
            "Your session changed. Please restore access."
        );
    }
}


// ============================================================
// UPLOAD MEDIA
// ============================================================

export async function uploadMedia(file, mediaType) {

    const config = validateMediaFile(file, mediaType);

    await validateFileSignature(file);

    const path = createMediaPath(file, mediaType);

    const access = await verifyCMSAccess("create");

    const storage = supabase.storage.from(config.bucket);

    let confirmed = false;

    try {

        const { data, error } = await storage.upload(
            path,
            file,
            {
                contentType: file.type,
                cacheControl: "3600",
                upsert: false,
            }
        );

        if (error || data?.path !== path) {
            throw new Error("Media upload could not be confirmed.");
        }

        confirmed = true;

        await verifyMediaSession(access, "create");

        let publicUrl = null;

        if (config.isPublic) {

            const result = storage.getPublicUrl(path);

            publicUrl = result.data.publicUrl;
        }

        return {
            mediaType,
            bucket: config.bucket,
            path,
            publicUrl,
            isPublic: config.isPublic,
            originalName: file.name,
            size: file.size,
            contentType: file.type,
        };

    } catch {

        const failure = new Error(
            confirmed
                ? "File uploaded, but access could not be reverified."
                : "Upload could not be confirmed. Verify storage before retrying."
        );

        failure.mutationCommitted = confirmed;
        failure.outcomeUncertain = !confirmed;
        failure.mediaPath = path;
        failure.bucket = config.bucket;

        throw failure;
    }
}


// ============================================================
// ADMIN MEDIA PREVIEW
// ============================================================

export async function getAdminMediaUrl(path, mediaType) {

    const config = validateMediaPath(path, mediaType);

    const access = await verifyCMSAccess("read");

    const storage = supabase.storage.from(config.bucket);

    if (config.isPublic) {

        const { data } = storage.getPublicUrl(path);

        await verifyMediaSession(access, "read");

        return data.publicUrl;
    }

    const { data, error } = await storage.createSignedUrl(
        path,
        300
    );

    if (error || !data?.signedUrl) {
        throw new Error("Unable to preview the document.");
    }

    await verifyMediaSession(access, "read");

    return data.signedUrl;
}


// ============================================================
// DELETE MEDIA
// ============================================================

export async function deleteMedia(path, mediaType) {

    const config = validateMediaPath(path, mediaType);

    const access = await verifyCMSAccess("delete");

    let confirmed = false;

    try {

        const { data, error } = await supabase.storage
            .from(config.bucket)
            .remove([path]);

        if (
            error ||
            !Array.isArray(data) ||
            !data.some((item) => item.name === path)
        ) {
            throw new Error("Media deletion could not be confirmed.");
        }

        confirmed = true;

        await verifyMediaSession(access, "delete");

        return {
            deleted: true,
            bucket: config.bucket,
            path,
        };

    } catch {

        const failure = new Error(
            confirmed
                ? "File deleted, but access could not be reverified."
                : "Deletion could not be confirmed. Refresh storage before retrying."
        );

        failure.mutationCommitted = confirmed;
        failure.outcomeUncertain = !confirmed;
        failure.mediaPath = path;
        failure.bucket = config.bucket;

        throw failure;
    }
}


// ============================================================
// SERVICE EXPORT
// ============================================================

export const mediaService = Object.freeze({
    uploadMedia,
    getAdminMediaUrl,
    deleteMedia,
});
