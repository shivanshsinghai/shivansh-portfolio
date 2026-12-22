import { supabase } from "../../lib/supabaseClient";
import { verifyCMSAccess, runCMSRead } from "./skillsService";
import { CMSError, CMS_ERROR_CODES, getCMSErrorDetails } from "../../utils/cmsErrors";


import { getGithubRepositories } from "../public/githubService";

import {
    validateProject,
    getSafeUrl,
} from "../../utils/cmsValidation";

import {
    getProjects,
    createProject,
} from "./projectsService";

import { getProfile } from "./profileService";


// ============================================================
// 1. REPOSITORY NORMALIZATION
// ============================================================

export function normalizeRepositoryForImport(repository) {

    if (
        !repository ||
        !Number.isSafeInteger(repository.id) ||
        repository.id <= 0 ||
        typeof repository.name !== "string" ||
        !repository.name.trim()
    ) {
        throw new Error("Invalid GitHub repository.");
    }

    const title = repository.name
        .replace(/[-_]+/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase())
        .trim() || repository.name.trim();

    const technologies = [
        ...new Set(
            [
                repository.language,
                ...(Array.isArray(repository.topics)
                    ? repository.topics
                    : []),
            ]
                .filter(
                    (value) =>
                        typeof value === "string" &&
                        value.trim()
                )
                .map((value) => value.trim())
        ),
    ];

    return validateProject({
        github_repo_id: String(repository.id),
        source_type: "github",

        title,
        description: repository.description || null,

        github_url: getSafeUrl(repository.html_url),
        demo_url: getSafeUrl(repository.homepage),
        image_url: null,

        language: repository.language || null,
        technologies,

        display_order: 0,
        is_featured: false,
        is_published: false,
    });
}


// ============================================================
// 2. BUILD SYNCHRONIZATION PLAN
// ============================================================

export function buildGithubSyncPlan(
    repositories,
    existingProjects
) {

    if (
        !Array.isArray(repositories) ||
        !Array.isArray(existingProjects)
    ) {
        throw new Error(
            "Unable to prepare GitHub synchronization."
        );
    }

    const existingIds = new Set(
        existingProjects
            .filter(
                (project) =>
                    project.source_type === "github" &&
                    project.github_repo_id != null
            )
            .map((project) =>
                String(project.github_repo_id)
            )
    );

    const processedIds = new Set();

    const newProjects = [];
    const existingRepositories = [];
    const duplicateRepositories = [];
    const invalidRepositories = [];
    const seenIds = new Set();

    for (const repository of repositories) {

        if (Number.isSafeInteger(repository?.id) && repository.id > 0) {
            seenIds.add(String(repository.id));
        }
        let project;
        try {
            project = normalizeRepositoryForImport(repository);
        } catch {
            invalidRepositories.push(repository);
            continue;
        }

        const repoId = String(project.github_repo_id);

        if (processedIds.has(repoId)) {

            duplicateRepositories.push(repository);
            continue;
        }

        processedIds.add(repoId);

        if (existingIds.has(repoId)) {

            existingRepositories.push(repository);
            continue;
        }

        newProjects.push(project);
    }

    const unavailableProjects = existingProjects.filter(
        (project) =>
            project.source_type === "github" &&
            project.github_repo_id != null &&
            !seenIds.has(
                String(project.github_repo_id)
            )
    );

    return {
        newProjects,
        existingRepositories,
        duplicateRepositories,
        invalidRepositories,
        unavailableProjects,

        summary: {
            fetched: repositories.length,
            new: newProjects.length,
            existing: existingRepositories.length,
            duplicates: duplicateRepositories.length,
            invalid: invalidRepositories.length,
            unavailable: unavailableProjects.length,
        },
    };
}


// ============================================================
// 3. PREPARE GITHUB SYNCHRONIZATION
// ============================================================

export async function prepareGithubSync(
    username,
    existingProjects,
    { signal } = {}
) {

    if (
        typeof username !== "string" ||
        !username.trim()
    ) {
        throw new Error(
            "Configure your GitHub username before synchronization."
        );
    }

    const repositories = await getGithubRepositories(
        username.trim(),
        { signal }
    );

    return buildGithubSyncPlan(
        repositories,
        existingProjects
    );
}


// ============================================================
// 4. EXECUTE GITHUB SYNCHRONIZATION
// ============================================================

export async function getGithubSyncEnabled() {
    return runCMSRead(async () => {
        const { data, error } = await supabase.from("site_settings")
            .select("github_sync_enabled").eq("singleton", true).single();
        if (error) throw error;
        return data?.github_sync_enabled === true;
    });
}

async function assertSyncAccess(initial) {
    const current = await verifyCMSAccess("read");
    if (current.userId !== initial.userId || current.accessToken !== initial.accessToken) {
        throw new CMSError(CMS_ERROR_CODES.CONFLICT, { operation: "read" });
    }
}

async function assertEnabled() {
    if (!(await getGithubSyncEnabled())) {
        throw new Error("GitHub synchronization is disabled in site settings.");
    }
}

let synchronizationInProgress = false;

export async function syncGithubRepositories(
    { publishNew = false } = {}
) {

    if (synchronizationInProgress) {
        throw new Error(
            "GitHub synchronization is already in progress."
        );
    }

    if (typeof publishNew !== "boolean") {
        throw new Error(
            "Invalid publication preference."
        );
    }

    synchronizationInProgress = true;

    try {

        const initial = await verifyCMSAccess("read");
        await assertEnabled();
        const profile = await getProfile();

        const username = profile?.github_username;

        if (
            typeof username !== "string" ||
            !username.trim()
        ) {
            throw new Error(
                "Configure your GitHub username in the profile."
            );
        }

        const existingProjects = await getProjects({
            sourceType: "github",
        });

        const plan = await prepareGithubSync(
            username,
            existingProjects
        );

        const importedProjects = [];

        let failure = null;
        let reconciled = 0;

        for (const project of plan.newProjects) {

            try {

                await assertSyncAccess(initial);
                await assertEnabled();
                await assertSyncAccess(initial);
                const createdProject = await createProject({
                    ...project,
                    is_published: publishNew,
                });

                importedProjects.push(createdProject);

            } catch (error) {
                const details = getCMSErrorDetails(error, { operation: "read" });
                if (details.code === CMS_ERROR_CODES.DUPLICATE_RECORD &&
                    !details.mutationCommitted && !details.outcomeUncertain) {
                    try {
                        await assertSyncAccess(initial);
                        const latest = await getProjects({ sourceType: "github" });
                        await assertSyncAccess(initial);
                        if (latest.some(row => String(row.github_repo_id) === String(project.github_repo_id))) {
                            reconciled += 1;
                            continue;
                        }
                    } catch {
                        // Stop safely when reconciliation cannot be confirmed.
                    }
                }

                failure = {
                    githubRepoId: project.github_repo_id,
                    title: project.title,

                    mutationCommitted:
                        error?.mutationCommitted === true,

                    outcomeUncertain:
                        error?.outcomeUncertain === true,

                    message:
                        "Import stopped. Refresh the project list " +
                        "and verify the latest database records " +
                        "before synchronizing again.",
                };

                break;
            }
        }

        return {
            username,

            status: failure || plan.summary.invalid ? "incomplete" : "success",

            importedProjects,

            unavailableProjects:
                plan.unavailableProjects,

            failure,

            summary: {
                fetched: plan.summary.fetched,

                existing: plan.summary.existing + reconciled,
                reconciled,
                invalid: plan.summary.invalid,

                duplicates: plan.summary.duplicates,

                unavailable: plan.summary.unavailable,

                imported: importedProjects.length,

                remainingUnconfirmed:
                    plan.newProjects.length -
                    importedProjects.length - reconciled,
            },

            completedAt: new Date().toISOString(),
        };

    } finally {

        synchronizationInProgress = false;
    }
}
