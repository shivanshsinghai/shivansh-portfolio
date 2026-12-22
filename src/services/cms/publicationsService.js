import {
    validatePublication,
    validateBoolean,
} from "../../utils/cmsValidation";

import {
    createCMSResource,
} from "./skillsService";


// ============================================================
// PUBLICATION RESOURCE
// ============================================================

const publicationResource = createCMSResource(

    "publications",

    [
        "id",
        "title",
        "subtitle",
        "author",
        "category",
        "publication_type",
        "publication_date",
        "genre",
        "description",
        "chapters",
        "pages",
        "themes",
        "cover_image_url",
        "pdf_url",
        "pdf_storage_path",
        "download_filename",
        "is_free",
        "allow_download",
        "is_published",
        "display_order",
        "created_at",
        "updated_at",
    ].join(","),

    validatePublication
);


// ============================================================
// PUBLICATION OPERATIONS
// ============================================================

export function getPublications(
    {
        signal,
        isPublished,
        isFree,
        allowDownload,
    } = {}
) {

    return publicationResource.list({
        signal,
        filters: {
            is_published:
                isPublished == null
                    ? undefined
                    : validateBoolean(isPublished),

            is_free:
                isFree == null
                    ? undefined
                    : validateBoolean(isFree),

            allow_download:
                allowDownload == null
                    ? undefined
                    : validateBoolean(allowDownload),
        },
    });
}


export const getPublicationById =
    publicationResource.getById;


export const createPublication =
    publicationResource.create;


// ============================================================
// CONCURRENCY-PROTECTED MUTATIONS
// ============================================================

export function updatePublication(
    id,
    data,
    options = {}
) {

    return publicationResource.update(
        id,
        data,
        {
            expectedUpdatedAt:
                options.expectedUpdatedAt ?? null,
        }
    );
}


export function deletePublication(
    id,
    options = {}
) {

    return publicationResource.remove(
        id,
        undefined,
        {
            expectedUpdatedAt:
                options.expectedUpdatedAt ?? null,
        }
    );
}


// ============================================================
// PUBLICATION SETTINGS
// ============================================================

export function setPublicationPublished(
    id,
    isPublished,
    options = {}
) {

    return updatePublication(
        id,
        {
            is_published: isPublished,
        },
        options
    );
}


export function setPublicationDownload(
    id,
    allowDownload,
    options = {}
) {

    return updatePublication(
        id,
        {
            allow_download: allowDownload,
        },
        options
    );
}


// ============================================================
// SERVICE EXPORT
// ============================================================

export const publicationsService = Object.freeze({

    getPublications,
    getPublicationById,
    createPublication,
    updatePublication,
    deletePublication,
    setPublicationPublished,
    setPublicationDownload,
});