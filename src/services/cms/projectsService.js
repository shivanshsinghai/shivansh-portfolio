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
// PROJECT VALIDATION AND SOURCE PROTECTION
// ============================================================

function validateProjectMutation(data, options = {}) {

    const payload = validateProject(data, options);

    if (options.mode === "update" && options.current) {

        const current = options.current;

        const sourceChanged =
            Object.hasOwn(payload, "source_type") &&
            payload.source_type !== current.source_type;

        const repositoryChanged =
            Object.hasOwn(payload, "github_repo_id") &&
            String(payload.github_repo_id) !==
                String(current.github_repo_id);

        if (sourceChanged || repositoryChanged) {

            const error = new CMSError(
                CMS_ERROR_CODES.CONFLICT,
                { operation: "update" }
            );

            error.message =
                "Project source and GitHub repository identity " +
                "cannot be changed through the CMS.";

            throw error;
        }
    }

    return payload;
}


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

    validateProjectMutation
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


export function updateProject(id, data, options = {}) {

    return projectResource.update(
        id,
        data,
        {
            expectedUpdatedAt:
                options.expectedUpdatedAt ?? null,
        }
    );
}


// ============================================================
// PROJECT DELETION
// ============================================================

export async function deleteProject(id, options = {}) {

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
        },

        {
            expectedUpdatedAt:
                options.expectedUpdatedAt ?? null,
        }
    );
}


// ============================================================
// PROJECT VISIBILITY
// ============================================================

export function setProjectPublished(
    id,
    isPublished,
    options = {}
) {

    return updateProject(
        id,
        {
            is_published: isPublished,
        },
        options
    );
}


export function setProjectFeatured(
    id,
    isFeatured,
    options = {}
) {

    return updateProject(
        id,
        {
            is_featured: isFeatured,
        },
        options
    );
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
