
import {
    validateCertification,
    validateBoolean,
} from "../../utils/cmsValidation";

import {
    createCMSResource,
} from "./skillsService";


// ============================================================
// CERTIFICATION RESOURCE
// ============================================================

const certificationResource = createCMSResource(

    "certifications",

    [
        "id",
        "title",
        "issuer",
        "platform",
        "issued_date",
        "duration_hours",
        "credential_id",
        "credential_url",
        "description",
        "skills",
        "display_order",
        "is_published",
        "created_at",
        "updated_at",
    ].join(","),

    validateCertification
);


// ============================================================
// CERTIFICATION OPERATIONS
// ============================================================

export function getCertifications(
    {
        signal,
        isPublished,
    } = {}
) {

    return certificationResource.list({
        signal,
        filters: {
            is_published:
                isPublished == null
                    ? undefined
                    : validateBoolean(isPublished),
        },
    });
}


export const getCertificationById =
    certificationResource.getById;


export const createCertification =
    certificationResource.create;


export const updateCertification =
    certificationResource.update;


export const deleteCertification = (id) =>
    certificationResource.remove(id);


// ============================================================
// SERVICE EXPORT
// ============================================================

export const certificationsService = Object.freeze({

    getCertifications,
    getCertificationById,
    createCertification,
    updateCertification,
    deleteCertification,
});
