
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


export const updatePublication =
    publicationResource.update;


export const deletePublication = (id) =>
    publicationResource.remove(id);


// ============================================================
// PUBLICATION SETTINGS
// ============================================================

export function setPublicationPublished(
    id,
    isPublished
) {

    return updatePublication(id, {
        is_published: isPublished,
    });
}


export function setPublicationDownload(
    id,
    allowDownload
) {

    return updatePublication(id, {
        allow_download: allowDownload,
    });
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
