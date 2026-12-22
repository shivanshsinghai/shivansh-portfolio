import { supabase } from "../../lib/supabaseClient";
import { verifyCMSAccess } from "./skillsService";
import { CMSError, CMS_ERROR_CODES } from "../../utils/cmsErrors";
vi.mock("../../lib/supabaseClient", () => ({ supabase: { from: vi.fn() } }));
vi.mock("./skillsService", () => ({ verifyCMSAccess: vi.fn(), runCMSRead: callback => callback() }));
function mockSetting(enabled) {
    supabase.from.mockReturnValue({ select: () => ({ eq: () => ({ single: async () => ({ data: { github_sync_enabled: enabled }, error: null }) }) }) });
}

import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
} from "vitest";

import {
    normalizeRepositoryForImport,
    buildGithubSyncPlan,
    prepareGithubSync,
    syncGithubRepositories,
} from "./githubSyncService";

import { getGithubRepositories } from "../public/githubService";
import { getProjects, createProject } from "./projectsService";
import { getProfile } from "./profileService";


// ============================================================
// 1. MOCK SERVICES
// ============================================================

vi.mock("../public/githubService", () => ({
    getGithubRepositories: vi.fn(),
}));

vi.mock("./projectsService", () => ({
    getProjects: vi.fn(),
    createProject: vi.fn(),
}));

vi.mock("./profileService", () => ({
    getProfile: vi.fn(),
}));


// ============================================================
// 2. TEST DATA
// ============================================================

function createRepository(overrides = {}) {

    return {
        id: 101,
        name: "python-project",
        description: "Python analytics project",
        html_url: "https://github.com/testuser/python-project",
        homepage: "",
        language: "Python",
        topics: ["python", "analytics"],
        ...overrides,
    };
}

function createExistingProject(overrides = {}) {

    return {
        id: "project-1",
        github_repo_id: 101,
        source_type: "github",
        title: "Customized Project",
        is_published: false,
        is_featured: true,
        ...overrides,
    };
}

beforeEach(() => {

    vi.resetAllMocks();
    mockSetting(true);
    verifyCMSAccess.mockResolvedValue({ userId: "admin", accessToken: "test-token" });

    getProfile.mockResolvedValue({
        github_username: "testuser",
    });

    getProjects.mockResolvedValue([]);

    getGithubRepositories.mockResolvedValue([
        createRepository(),
    ]);

    createProject.mockImplementation(async (project) => ({
        ...project,
        id: "created-project",
    }));
});


// ============================================================
// 3. NORMALIZATION TESTS
// ============================================================

describe("normalizeRepositoryForImport", () => {

    it("normalizes repository title", () => {

        const result = normalizeRepositoryForImport(
            createRepository()
        );

        expect(result.title).toBe("Python Project");
    });

    it("preserves repository identity", () => {

        const result = normalizeRepositoryForImport(
            createRepository()
        );

        expect(String(result.github_repo_id)).toBe("101");
        expect(result.source_type).toBe("github");
    });

    it("imports repositories as drafts by default", () => {

        const result = normalizeRepositoryForImport(
            createRepository()
        );

        expect(result.is_published).toBe(false);
        expect(result.is_featured).toBe(false);
    });

    it("removes duplicate technologies", () => {

        const result = normalizeRepositoryForImport(
            createRepository({
                topics: ["Python", "Python", "SQL"],
            })
        );

        expect(result.technologies).toEqual([
            "Python",
            "SQL",
        ]);
    });

    it("handles missing optional metadata", () => {

        const result = normalizeRepositoryForImport(
            createRepository({
                description: null,
                language: null,
                topics: null,
                homepage: null,
            })
        );

        expect(result.technologies).toEqual([]);
        expect(result.demo_url).toBeNull();
    });

    it("rejects invalid repository IDs", () => {

        expect(() =>
            normalizeRepositoryForImport(
                createRepository({ id: -1 })
            )
        ).toThrow();
    });

    it("rejects unsafe integer IDs", () => {

        expect(() =>
            normalizeRepositoryForImport(
                createRepository({
                    id: Number.MAX_SAFE_INTEGER + 1,
                })
            )
        ).toThrow();
    });

    it("rejects missing repository names", () => {

        expect(() =>
            normalizeRepositoryForImport(
                createRepository({ name: "" })
            )
        ).toThrow();
    });

    it("removes unsafe URLs", () => {

        const result = normalizeRepositoryForImport(
            createRepository({
                homepage: "javascript:alert(1)",
            })
        );

        expect(result.demo_url).toBeNull();
    });
});


// ============================================================
// 4. SYNCHRONIZATION PLAN TESTS
// ============================================================

describe("buildGithubSyncPlan", () => {

    it("identifies new repositories", () => {

        const plan = buildGithubSyncPlan(
            [createRepository()],
            []
        );

        expect(plan.summary.new).toBe(1);
    });

    it("skips existing GitHub projects", () => {

        const plan = buildGithubSyncPlan(
            [createRepository()],
            [createExistingProject()]
        );

        expect(plan.summary.new).toBe(0);
        expect(plan.summary.existing).toBe(1);
    });

    it("detects duplicate repository IDs", () => {

        const plan = buildGithubSyncPlan(
            [
                createRepository(),
                createRepository(),
            ],
            []
        );

        expect(plan.summary.new).toBe(1);
        expect(plan.summary.duplicates).toBe(1);
    });

    it("does not modify existing customizations", () => {

        const existing = Object.freeze(
            createExistingProject()
        );

        buildGithubSyncPlan(
            [createRepository()],
            [existing]
        );

        expect(existing.title).toBe("Customized Project");
        expect(existing.is_published).toBe(false);
        expect(existing.is_featured).toBe(true);
    });

    it("ignores manual projects when matching IDs", () => {

        const plan = buildGithubSyncPlan(
            [createRepository()],
            [
                createExistingProject({
                    source_type: "manual",
                    github_repo_id: null,
                }),
            ]
        );

        expect(plan.summary.new).toBe(1);
        expect(plan.summary.unavailable).toBe(0);
    });

    it("reports unavailable repositories", () => {

        const plan = buildGithubSyncPlan(
            [],
            [createExistingProject()]
        );

        expect(plan.summary.unavailable).toBe(1);
        expect(plan.unavailableProjects).toHaveLength(1);
    });

    it("matches numeric and string repository IDs", () => {

        const plan = buildGithubSyncPlan(
            [createRepository()],
            [
                createExistingProject({
                    github_repo_id: "101",
                }),
            ]
        );

        expect(plan.summary.existing).toBe(1);
    });

    it("handles empty repository lists", () => {

        const plan = buildGithubSyncPlan([], []);

        expect(plan.summary.fetched).toBe(0);
        expect(plan.summary.new).toBe(0);
    });

    it("rejects invalid input", () => {

        expect(() =>
            buildGithubSyncPlan(null, [])
        ).toThrow();
    });
});


// ============================================================
// 5. PREPARATION TESTS
// ============================================================

describe("prepareGithubSync", () => {

    it("fetches repositories for the configured username", async () => {

        await prepareGithubSync("testuser", []);

        expect(getGithubRepositories)
            .toHaveBeenCalledWith(
                "testuser",
                { signal: undefined }
            );
    });

    it("rejects an empty username", async () => {

        await expect(
            prepareGithubSync("", [])
        ).rejects.toThrow();

        expect(getGithubRepositories)
            .not.toHaveBeenCalled();
    });

    it("propagates GitHub API failures", async () => {

        getGithubRepositories.mockRejectedValue(
            new Error("GitHub API unavailable")
        );

        await expect(
            prepareGithubSync("testuser", [])
        ).rejects.toThrow("GitHub API unavailable");
    });
});


// ============================================================
// 6. DATABASE SYNCHRONIZATION TESTS
// ============================================================

describe("syncGithubRepositories", () => {

    it("imports new repositories successfully", async () => {

        const result = await syncGithubRepositories();

        expect(result.status).toBe("success");
        expect(result.summary.imported).toBe(1);
        expect(createProject).toHaveBeenCalledTimes(1);
    });

    it("imports drafts by default", async () => {

        await syncGithubRepositories();

        expect(createProject).toHaveBeenCalledWith(
            expect.objectContaining({
                is_published: false,
            })
        );
    });

    it("supports published imports", async () => {

        await syncGithubRepositories({
            publishNew: true,
        });

        expect(createProject).toHaveBeenCalledWith(
            expect.objectContaining({
                is_published: true,
            })
        );
    });

    it("does not recreate existing repositories", async () => {

        getProjects.mockResolvedValue([
            createExistingProject(),
        ]);

        const result = await syncGithubRepositories();

        expect(result.summary.existing).toBe(1);
        expect(result.summary.imported).toBe(0);
        expect(createProject).not.toHaveBeenCalled();
    });

    it("never republishes existing hidden projects", async () => {

        getProjects.mockResolvedValue([
            createExistingProject({
                is_published: false,
            }),
        ]);

        await syncGithubRepositories({
            publishNew: true,
        });

        expect(createProject).not.toHaveBeenCalled();
    });

    it("performs no writes when GitHub fails", async () => {

        getGithubRepositories.mockRejectedValue(
            new Error("GitHub unavailable")
        );

        await expect(
            syncGithubRepositories()
        ).rejects.toThrow();

        expect(createProject).not.toHaveBeenCalled();
    });

    it("performs no writes when authorization fails", async () => {

        getProfile.mockRejectedValue(
            new Error("Access denied")
        );

        await expect(
            syncGithubRepositories()
        ).rejects.toThrow("Access denied");

        expect(createProject).not.toHaveBeenCalled();
    });

    it("rejects a missing configured username", async () => {

        getProfile.mockResolvedValue({
            github_username: "",
        });

        await expect(
            syncGithubRepositories()
        ).rejects.toThrow();

        expect(createProject).not.toHaveBeenCalled();
    });

    it("reports incomplete imports after a database failure", async () => {

        getGithubRepositories.mockResolvedValue([
            createRepository(),
            createRepository({ id: 102 }),
        ]);

        createProject
            .mockResolvedValueOnce({ id: "created-1" })
            .mockRejectedValueOnce(
                new Error("Database failure")
            );

        const result = await syncGithubRepositories();

        expect(result.status).toBe("incomplete");
        expect(result.summary.imported).toBe(1);
        expect(result.summary.remainingUnconfirmed).toBe(1);
    });

    it("preserves uncertain mutation information", async () => {

        createProject.mockRejectedValue(
            Object.assign(
                new Error("Connection lost"),
                { outcomeUncertain: true }
            )
        );

        const result = await syncGithubRepositories();

        expect(result.failure.outcomeUncertain).toBe(true);
        expect(result.status).toBe("incomplete");
    });

    it("preserves confirmed mutation information", async () => {

        createProject.mockRejectedValue(
            Object.assign(
                new Error("Session verification failed"),
                { mutationCommitted: true }
            )
        );

        const result = await syncGithubRepositories();

        expect(result.failure.mutationCommitted).toBe(true);
    });

    it("rejects invalid publication preferences", async () => {

        await expect(
            syncGithubRepositories({
                publishNew: "true",
            })
        ).rejects.toThrow();

        expect(createProject).not.toHaveBeenCalled();
    });

    it("prevents overlapping synchronization", async () => {

        let resolveProfile;

        getProfile.mockReturnValueOnce(
            new Promise((resolve) => {
                resolveProfile = resolve;
            })
        );

        const firstSync = syncGithubRepositories();

        try {

            await expect(
                syncGithubRepositories()
            ).rejects.toThrow("already in progress");

        } finally {

            resolveProfile({
                github_username: "testuser",
            });

            await firstSync;
        }
    });

    it("releases the synchronization lock after failure", async () => {

        getProfile.mockRejectedValueOnce(
            new Error("Temporary failure")
        );

        await expect(
            syncGithubRepositories()
        ).rejects.toThrow();

        const result = await syncGithubRepositories();

        expect(result.status).toBe("success");
    });

    it("reports unavailable repositories without importing them", async () => {

        getProjects.mockResolvedValue([
            createExistingProject(),
        ]);

        getGithubRepositories.mockResolvedValue([]);

        const result = await syncGithubRepositories();

        expect(result.summary.unavailable).toBe(1);
        expect(createProject).not.toHaveBeenCalled();
    });
});

 describe("Review corrections", () => {
    it("blocks disabled synchronization before fetching", async () => {
        mockSetting(false);
        await expect(syncGithubRepositories()).rejects.toThrow("disabled");
        expect(getGithubRepositories).not.toHaveBeenCalled();
        expect(createProject).not.toHaveBeenCalled();
    });
    it("isolates malformed repositories", () => {
        const plan = buildGithubSyncPlan([null, createRepository()], []);
        expect(plan.summary.invalid).toBe(1);
        expect(plan.summary.new).toBe(1);
    });
    it("stops on changed session", async () => {
        verifyCMSAccess.mockResolvedValueOnce({ userId: "admin", accessToken: "original" });
        const result = await syncGithubRepositories();
        expect(result.status).toBe("incomplete");
        expect(createProject).not.toHaveBeenCalled();
    });
    it("reconciles a confirmed concurrent duplicate", async () => {
        getProjects.mockResolvedValueOnce([]).mockResolvedValueOnce([createExistingProject()]);
        createProject.mockRejectedValueOnce(new CMSError(CMS_ERROR_CODES.DUPLICATE_RECORD, { operation: "create" }));
        const result = await syncGithubRepositories();
        expect(result.summary.reconciled).toBe(1);
        expect(result.summary.remainingUnconfirmed).toBe(0);
    });
});
