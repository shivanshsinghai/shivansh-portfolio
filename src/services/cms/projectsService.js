
import {
    validateProject,
    validateBoolean,
    validateEnum,
    PROJECT_SOURCE_TYPES,
} from "../../utils/cmsValidation";

import {
    CMSError,
    CMS_ERROR_CODES,
} from "../../utils/cmsErrors";

import {
    createCMSResource,
} from "./skillsService";


// ============================================================
// PROJECT RESOURCE
// ============================================================

const projectResource = createCMSResource(

    "projects",

    [
        "id",
        "github_repo_id",
        "source_type",
        "title",
        "description",
        "github_url",
        "demo_url",
        "image_url",
        "language",
        "technologies",
        "is_featured",
        "is_published",
        "display_order",
        "created_at",
        "updated_at",
    ].join(","),

    validateProject
);


// ============================================================
// PROJECT OPERATIONS
// ============================================================

export function getProjects(
    {
        signal,
        isPublished,
        isFeatured,
        sourceType,
    } = {}
) {

    return projectResource.list({
        signal,
        filters: {
            is_published:
                isPublished == null
                    ? undefined
                    : validateBoolean(isPublished),

            is_featured:
                isFeatured == null
                    ? undefined
                    : validateBoolean(isFeatured),

            source_type:
                sourceType == null
                    ? undefined
                    : validateEnum(
                        sourceType,
                        PROJECT_SOURCE_TYPES,
                        "Project source"
                    ),
        },
    });
}


export const getProjectById =
    projectResource.getById;


export const createProject =
    projectResource.create;


export const updateProject =
    projectResource.update;


// ============================================================
// PROJECT DELETION
// ============================================================

export async function deleteProject(id) {

    return projectResource.remove(
        id,
        async (project) => {

            // Preserve GitHub repository visibility overrides.

            if (project.source_type === "github") {

                const error = new CMSError(
                    CMS_ERROR_CODES.CONFLICT,
                    { operation: "delete" }
                );

                error.message =
                    "GitHub-linked projects cannot be deleted " +
                    "until repository synchronization and " +
                    "visibility handling are implemented. " +
                    "Unpublish the project instead.";

                throw error;
            }
        }
    );
}


// ============================================================
// PROJECT VISIBILITY
// ============================================================

export function setProjectPublished(id, isPublished) {

    return updateProject(id, {
        is_published: isPublished,
    });
}


export function setProjectFeatured(id, isFeatured) {

    return updateProject(id, {
        is_featured: isFeatured,
    });
}


// ============================================================
// SERVICE EXPORT
// ============================================================

export const projectsService = Object.freeze({

    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
    setProjectPublished,
    setProjectFeatured,
});
