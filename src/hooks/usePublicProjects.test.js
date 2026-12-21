
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

import {
  renderHook,
  act,
  waitFor,
} from "@testing-library/react";

import usePublicProjects from "./usePublicProjects";
import usePublicPortfolio from "./usePublicPortfolio";
import usePublicProfile from "./usePublicProfile";

import {
  getGithubRepositories,
} from "../services/public/githubService";

// ============================================
// MOCK DEPENDENCIES
// ============================================

vi.mock("./usePublicPortfolio", () => ({
  default: vi.fn(),
}));

vi.mock("./usePublicProfile", () => ({
  default: vi.fn(),
}));

vi.mock(
  "../services/public/githubService",
  async (importOriginal) => {
    const actual = await importOriginal();

    return {
      ...actual,
      getGithubRepositories: vi.fn(),
    };
  }
);

// ============================================
// TEST HELPERS
// ============================================

function createRepository(overrides = {}) {
  return {
    id: 101,
    name: "python-project",
    description: "Python project",
    html_url:
      "https://github.com/testuser/python-project",
    homepage: "",
    language: "Python",
    topics: ["python"],
    stargazers_count: 5,
    forks_count: 2,
    updated_at: "2026-12-21T10:00:00Z",
    ...overrides,
  };
}

function createManualProject(overrides = {}) {
  return {
    id: "manual-1",
    source_type: "manual",
    github_repo_id: null,
    title: "Manual Project",
    description: "CMS project",
    github_url: null,
    demo_url: null,
    image_url: null,
    language: "Python",
    technologies: ["Python"],
    is_featured: true,
    display_order: 1,
    ...overrides,
  };
}

function createContext(overrides = {}) {
  return {
    data: {
      projects: [],
      hiddenGithubRepoIds: [],
    },
    errors: {},
    loading: false,
    error: null,
    refresh: vi.fn().mockResolvedValue(null),
    ...overrides,
  };
}

function createDeferred() {
  let resolve;

  const promise = new Promise((res) => {
    resolve = res;
  });

  return { promise, resolve };
}

beforeEach(() => {
  vi.mocked(usePublicPortfolio).mockReset();
  vi.mocked(usePublicProfile).mockReset();
  vi.mocked(getGithubRepositories).mockReset();

  vi.mocked(usePublicPortfolio)
    .mockReturnValue(createContext());

  vi.mocked(usePublicProfile)
    .mockReturnValue({
      personalInfo: {
        githubUsername: "testuser",
        github: "https://github.com/testuser",
      },
    });

  vi.mocked(getGithubRepositories)
    .mockResolvedValue([createRepository()]);
});

// ============================================
// LOADING AND PROJECT RETRIEVAL
// ============================================

describe("usePublicProjects retrieval", () => {
  it("fetches GitHub repositories after visibility verification", async () => {
    const { result } =
      renderHook(usePublicProjects);

    await waitFor(() => {
      expect(result.current.githubLoading)
        .toBe(false);
    });

    expect(getGithubRepositories)
      .toHaveBeenCalledWith(
        "testuser",
        {
          signal: expect.any(AbortSignal),
        }
      );

    expect(result.current.totalProjects).toBe(1);

    expect(result.current.projects[0].title)
      .toBe("Python Project");
  });

  it("exposes the GitHub username and profile URL", async () => {
    const { result } =
      renderHook(usePublicProjects);

    await waitFor(() => {
      expect(result.current.githubLoading)
        .toBe(false);
    });

    expect(result.current.githubUsername)
      .toBe("testuser");

    expect(result.current.githubProfileUrl)
      .toBe("https://github.com/testuser");
  });

  it("combines CMS and GitHub projects", async () => {
    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          data: {
            projects: [createManualProject()],
            hiddenGithubRepoIds: [],
          },
        })
      );

    const { result } =
      renderHook(usePublicProjects);

    await waitFor(() => {
      expect(result.current.totalProjects)
        .toBe(2);
    });

    expect(result.current.featuredProjects)
      .toBe(1);

    expect(result.current.projects[0].title)
      .toBe("Manual Project");
  });

  it("exposes the GitHub loading state", async () => {
    const deferred = createDeferred();

    vi.mocked(getGithubRepositories)
      .mockReturnValue(deferred.promise);

    const { result } =
      renderHook(usePublicProjects);

    expect(result.current.githubLoading)
      .toBe(true);

    await act(async () => {
      deferred.resolve([createRepository()]);
      await deferred.promise;
    });

    expect(result.current.githubLoading)
      .toBe(false);
  });

  it("does not fetch while the provider is loading", () => {
    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          loading: true,
        })
      );

    const { result } =
      renderHook(usePublicProjects);

    expect(result.current.loading).toBe(true);

    expect(getGithubRepositories)
      .not.toHaveBeenCalled();
  });

  it("does not fetch without a GitHub username", () => {
    vi.mocked(usePublicProfile)
      .mockReturnValue({
        personalInfo: {
          githubUsername: "",
        },
      });

    const { result } =
      renderHook(usePublicProjects);

    expect(getGithubRepositories)
      .not.toHaveBeenCalled();

    expect(result.current.githubLoading)
      .toBe(false);
  });
});

// ============================================
// VISIBILITY PROTECTION
// ============================================

describe("usePublicProjects visibility", () => {
  it("excludes hidden GitHub repositories", async () => {
    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          data: {
            projects: [],
            hiddenGithubRepoIds: ["101"],
          },
        })
      );

    const { result } =
      renderHook(usePublicProjects);

    await waitFor(() => {
      expect(result.current.githubLoading)
        .toBe(false);
    });

    expect(result.current.projects).toEqual([]);
  });

  it("does not fetch GitHub when visibility is unavailable", () => {
    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          data: {
            projects: [],
            hiddenGithubRepoIds: null,
          },
        })
      );

    const { result } =
      renderHook(usePublicProjects);

    expect(getGithubRepositories)
      .not.toHaveBeenCalled();

    expect(result.current.visibilityError)
      .toBeTruthy();

    expect(result.current.projects).toEqual([]);
  });

  it("retains manual projects during visibility failure", () => {
    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          data: {
            projects: [createManualProject()],
            hiddenGithubRepoIds: null,
          },
        })
      );

    const { result } =
      renderHook(usePublicProjects);

    expect(result.current.totalProjects).toBe(1);

    expect(result.current.projects[0].source)
      .toBe("manual");

    expect(getGithubRepositories)
      .not.toHaveBeenCalled();
  });

  it("does not fetch when CMS project data is unavailable", () => {
    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          data: {
            projects: null,
            hiddenGithubRepoIds: [],
          },
          errors: {
            projects: "CMS projects unavailable",
          },
        })
      );

    const { result } =
      renderHook(usePublicProjects);

    expect(getGithubRepositories)
      .not.toHaveBeenCalled();

    expect(result.current.projects).toEqual([]);

    expect(result.current.error)
      .toBe("CMS projects unavailable");
  });

  it("removes newly hidden repositories after data changes", async () => {
    const { result, rerender } =
      renderHook(usePublicProjects);

    await waitFor(() => {
      expect(result.current.totalProjects)
        .toBe(1);
    });

    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          data: {
            projects: [],
            hiddenGithubRepoIds: ["101"],
          },
        })
      );

    rerender();

    expect(result.current.projects).toEqual([]);
  });
});

// ============================================
// ERROR HANDLING AND RETRY
// ============================================

describe("usePublicProjects error handling", () => {
  it("preserves manual projects after GitHub failure", async () => {
    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          data: {
            projects: [createManualProject()],
            hiddenGithubRepoIds: [],
          },
        })
      );

    vi.mocked(getGithubRepositories)
      .mockRejectedValue(
        new Error("GitHub API unavailable")
      );

    const { result } =
      renderHook(usePublicProjects);

    await waitFor(() => {
      expect(result.current.githubError)
        .toBe("GitHub API unavailable");
    });

    expect(result.current.totalProjects).toBe(1);

    expect(result.current.projects[0].source)
      .toBe("manual");

    expect(result.current.githubLoading)
      .toBe(false);
  });

  it("handles non-Error GitHub rejections", async () => {
    vi.mocked(getGithubRepositories)
      .mockRejectedValue("Unknown failure");

    const { result } =
      renderHook(usePublicProjects);

    await waitFor(() => {
      expect(result.current.githubError)
        .toBe("Unable to load GitHub repositories.");
    });
  });

  it("prioritizes project-specific CMS errors", () => {
    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          data: {
            projects: null,
            hiddenGithubRepoIds: [],
          },
          errors: {
            projects: "Project error",
          },
          error: "General error",
        })
      );

    const { result } =
      renderHook(usePublicProjects);

    expect(result.current.error)
      .toBe("Project error");
  });

  it("recovers from a GitHub failure after retry", async () => {
    const refresh =
      vi.fn().mockResolvedValue(null);

    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({ refresh })
      );

    vi.mocked(getGithubRepositories)
      .mockRejectedValueOnce(
        new Error("Temporary failure")
      );

    const { result } =
      renderHook(usePublicProjects);

    await waitFor(() => {
      expect(result.current.githubError)
        .toBe("Temporary failure");
    });

    await act(async () => {
      await result.current.refresh();
    });

    await waitFor(() => {
      expect(result.current.totalProjects)
        .toBe(1);
    });

    expect(result.current.githubError).toBeNull();

    expect(refresh).toHaveBeenCalledOnce();

    expect(getGithubRepositories)
      .toHaveBeenCalledTimes(2);
  });
});

// ============================================
// REQUEST CANCELLATION
// ============================================

describe("usePublicProjects lifecycle", () => {
  it("aborts active requests when unmounted", async () => {
    const deferred = createDeferred();

    vi.mocked(getGithubRepositories)
      .mockReturnValue(deferred.promise);

    const { unmount } =
      renderHook(usePublicProjects);

    const signal =
      getGithubRepositories.mock.calls[0][1].signal;

    unmount();

    expect(signal.aborted).toBe(true);

    await act(async () => {
      deferred.resolve([createRepository()]);
      await deferred.promise;
    });
  });

  it("cancels requests when the GitHub username changes", async () => {
    const deferred = createDeferred();

    vi.mocked(getGithubRepositories)
      .mockReturnValueOnce(deferred.promise);

    const { result, rerender } =
      renderHook(usePublicProjects);

    const firstSignal =
      getGithubRepositories.mock.calls[0][1].signal;

    vi.mocked(usePublicProfile)
      .mockReturnValue({
        personalInfo: {
          githubUsername: "newuser",
          github: "https://github.com/newuser",
        },
      });

    rerender();

    expect(firstSignal.aborted).toBe(true);

    await waitFor(() => {
      expect(result.current.githubLoading)
        .toBe(false);
    });

    expect(getGithubRepositories)
      .toHaveBeenLastCalledWith(
        "newuser",
        {
          signal: expect.any(AbortSignal),
        }
      );

    await act(async () => {
      deferred.resolve([]);
      await deferred.promise;
    });

    expect(result.current.totalProjects).toBe(1);

    expect(result.current.githubUsername)
      .toBe("newuser");
  });

  it("cancels active requests when visibility becomes unavailable", async () => {
    const deferred = createDeferred();

    vi.mocked(getGithubRepositories)
      .mockReturnValue(deferred.promise);

    const { result, rerender } =
      renderHook(usePublicProjects);

    const signal =
      getGithubRepositories.mock.calls[0][1].signal;

    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          data: {
            projects: [],
            hiddenGithubRepoIds: null,
          },
        })
      );

    rerender();

    expect(signal.aborted).toBe(true);

    await act(async () => {
      deferred.resolve([createRepository()]);
      await deferred.promise;
    });

    expect(result.current.projects).toEqual([]);

    expect(result.current.visibilityError)
      .toBeTruthy();
  });
});
