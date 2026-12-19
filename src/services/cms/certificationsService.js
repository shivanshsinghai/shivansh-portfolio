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
// CERTIFICATION READ OPERATIONS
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


// ============================================================
// CREATE CERTIFICATION
// ============================================================

export const createCertification =
    certificationResource.create;


// ============================================================
// UPDATE CERTIFICATION
// ============================================================

export function updateCertification(
    id,
    data,
    options = {}
) {

    return certificationResource.update(
        id,
        data,
        {
            expectedUpdatedAt:
                options.expectedUpdatedAt ?? null,
        }
    );
}


// ============================================================
// DELETE CERTIFICATION
// ============================================================

export function deleteCertification(
    id,
    options = {}
) {

    return certificationResource.remove(
        id,
        undefined,
        {
            expectedUpdatedAt:
                options.expectedUpdatedAt ?? null,
        }
    );
}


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
