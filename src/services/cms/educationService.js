
import {
    validateEducation,
    validateTraining,
    validateBoolean,
} from "../../utils/cmsValidation";

import {
    createCMSResource,
} from "./skillsService";


// ============================================================
// EDUCATION RESOURCE
// ============================================================

const educationResource = createCMSResource(

    "education",

    [
        "id",
        "degree",
        "institution",
        "location",
        "graduation_year",
        "display_order",
        "is_published",
        "created_at",
        "updated_at",
    ].join(","),

    validateEducation
);


// ============================================================
// TRAINING RESOURCE
// ============================================================

const trainingResource = createCMSResource(

    "training",

    [
        "id",
        "title",
        "institution",
        "location",
        "start_date",
        "end_date",
        "is_ongoing",
        "description",
        "display_order",
        "is_published",
        "created_at",
        "updated_at",
    ].join(","),

    validateTraining
);


// ============================================================
// EDUCATION OPERATIONS
// ============================================================

export function getEducation(
    {
        signal,
        isPublished,
    } = {}
) {

    return educationResource.list({
        signal,
        filters: {
            is_published:
                isPublished == null
                    ? undefined
                    : validateBoolean(isPublished),
        },
    });
}


export const getEducationById =
    educationResource.getById;


export const createEducation =
    educationResource.create;


export const updateEducation =
    educationResource.update;


export const deleteEducation = (id) =>
    educationResource.remove(id);


// ============================================================
// TRAINING OPERATIONS
// ============================================================

export function getTraining(
    {
        signal,
        isPublished,
        isOngoing,
    } = {}
) {

    return trainingResource.list({
        signal,
        filters: {
            is_published:
                isPublished == null
                    ? undefined
                    : validateBoolean(isPublished),

            is_ongoing:
                isOngoing == null
                    ? undefined
                    : validateBoolean(isOngoing),
        },
    });
}


export const getTrainingById =
    trainingResource.getById;


export const createTraining =
    trainingResource.create;


export const updateTraining =
    trainingResource.update;


export const deleteTraining = (id) =>
    trainingResource.remove(id);


// ============================================================
// SERVICE EXPORT
// ============================================================

export const educationService = Object.freeze({

    getEducation,
    getEducationById,
    createEducation,
    updateEducation,
    deleteEducation,

    getTraining,
    getTrainingById,
    createTraining,
    updateTraining,
    deleteTraining,
});
