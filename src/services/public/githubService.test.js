
import {
  describe,
  it,
  expect,
  vi,
  afterEach,
} from "vitest";

import {
  getGithubRepositories,
  mergePublicProjects,
} from "./githubService";

// ============================================
// TEST DATA
// ============================================

function createRepository(overrides = {}) {
  return {
    id: 101,
    name: "python-project",
    description: "Python project",
    private: false,
    fork: false,
    archived: false,
    owner: { login: "testuser" },
    html_url:
      "https://github.com/testuser/python-project",
    homepage: "",
    language: "Python",
    topics: ["python", "analytics"],
    stargazers_count: 5,
    forks_count: 2,
    updated_at: "2026-12-20T10:00:00Z",
    ...overrides,
  };
}

function createCMSProject(overrides = {}) {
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
    technologies: ["Python", "Pandas"],
    is_featured: false,
    display_order: 1,
    ...overrides,
  };
}

function mockResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  };
}

function merge(overrides = {}) {
  return mergePublicProjects({
    cmsProjects: [],
    githubRepositories: [],
    hiddenGithubRepoIds: [],
    ...overrides,
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

// ============================================
// GITHUB API TESTS
// ============================================

describe("getGithubRepositories", () => {
  it("returns an empty array without a username", async () => {
    const fetchMock = vi.fn();

    vi.stubGlobal("fetch", fetchMock);

    expect(await getGithubRepositories("")).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects invalid GitHub usernames", async () => {
    const fetchMock = vi.fn();

    vi.stubGlobal("fetch", fetchMock);

    await expect(
      getGithubRepositories("../invalid")
    ).rejects.toThrow("Invalid GitHub username.");

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fetches valid public repositories", async () => {
    const repository = createRepository();

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        mockResponse([repository])
      )
    );

    const result =
      await getGithubRepositories("testuser");

    expect(result).toEqual([repository]);
  });

  it("excludes private repositories", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        mockResponse([
          createRepository({ private: true }),
        ])
      )
    );

    expect(
      await getGithubRepositories("testuser")
    ).toEqual([]);
  });

  it("excludes forked repositories", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        mockResponse([
          createRepository({ fork: true }),
        ])
      )
    );

    expect(
      await getGithubRepositories("testuser")
    ).toEqual([]);
  });

  it("excludes archived repositories", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        mockResponse([
          createRepository({ archived: true }),
        ])
      )
    );

    expect(
      await getGithubRepositories("testuser")
    ).toEqual([]);
  });

  it("excludes GitHub profile repositories", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        mockResponse([
          createRepository({ name: "TestUser" }),
        ])
      )
    );

    expect(
      await getGithubRepositories("testuser")
    ).toEqual([]);
  });

  it("excludes repositories owned by another user", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        mockResponse([
          createRepository({
            owner: { login: "anotheruser" },
          }),
        ])
      )
    );

    expect(
      await getGithubRepositories("testuser")
    ).toEqual([]);
  });

  it("excludes invalid repository IDs", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        mockResponse([
          createRepository({ id: -1 }),
          createRepository({ id: 0 }),
          createRepository({
            id: Number.MAX_SAFE_INTEGER + 1,
          }),
        ])
      )
    );

    expect(
      await getGithubRepositories("testuser")
    ).toEqual([]);
  });

  it("handles GitHub rate limiting", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        mockResponse({}, 429)
      )
    );

    await expect(
      getGithubRepositories("testuser")
    ).rejects.toThrow("rate limit");
  });

  it("handles unsuccessful GitHub responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        mockResponse({}, 500)
      )
    );

    await expect(
      getGithubRepositories("testuser")
    ).rejects.toThrow(
      "Unable to load GitHub repositories."
    );
  });

  it("rejects invalid response data", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        mockResponse({ invalid: true })
      )
    );

    await expect(
      getGithubRepositories("testuser")
    ).rejects.toThrow(
      "Invalid GitHub repository response."
    );
  });

  it("supports repository pagination", async () => {
    const firstPage = Array.from(
      { length: 100 },
      (_, index) =>
        createRepository({ id: index + 1 })
    );

    const fetchMock = vi.fn()
      .mockResolvedValueOnce(
        mockResponse(firstPage)
      )
      .mockResolvedValueOnce(
        mockResponse([
          createRepository({ id: 101 }),
        ])
      );

    vi.stubGlobal("fetch", fetchMock);

    const result =
      await getGithubRepositories("testuser");

    expect(result).toHaveLength(101);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const secondUrl =
      fetchMock.mock.calls[1][0];

    expect(
      secondUrl.searchParams.get("page")
    ).toBe("2");
  });

  it("passes the abort signal to fetch", async () => {
    const controller = new AbortController();

    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse([])
    );

    vi.stubGlobal("fetch", fetchMock);

    await getGithubRepositories("testuser", {
      signal: controller.signal,
    });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(URL),
      expect.objectContaining({
        signal: controller.signal,
      })
    );
  });
});

// ============================================
// PROJECT MERGING TESTS
// ============================================

describe("mergePublicProjects", () => {
  it("returns an empty array for empty data", () => {
    expect(merge()).toEqual([]);
  });

  it("rejects unavailable CMS project data", () => {
    expect(() =>
      merge({ cmsProjects: null })
    ).toThrow(
      "Published project data is unavailable."
    );
  });

  it("includes manual CMS projects", () => {
    const result = merge({
      cmsProjects: [createCMSProject()],
    });

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Manual Project");
    expect(result[0].source).toBe("manual");
  });

  it("includes unmanaged GitHub repositories", () => {
    const result = merge({
      githubRepositories: [createRepository()],
    });

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Python Project");
    expect(result[0].source).toBe("github");
  });

  it("combines manual and GitHub projects", () => {
    const result = merge({
      cmsProjects: [createCMSProject()],
      githubRepositories: [createRepository()],
    });

    expect(result).toHaveLength(2);
  });

  it("excludes hidden GitHub repositories", () => {
    const result = merge({
      githubRepositories: [createRepository()],
      hiddenGithubRepoIds: ["101"],
    });

    expect(result).toEqual([]);
  });

  it("hides unmanaged GitHub projects when visibility is unavailable", () => {
    const result = merge({
      githubRepositories: [createRepository()],
      hiddenGithubRepoIds: null,
    });

    expect(result).toEqual([]);
  });

  it("retains manual projects when GitHub visibility is unavailable", () => {
    const result = merge({
      cmsProjects: [createCMSProject()],
      githubRepositories: [createRepository()],
      hiddenGithubRepoIds: null,
    });

    expect(result).toHaveLength(1);
    expect(result[0].source).toBe("manual");
  });

  it("uses CMS overrides without duplicating GitHub projects", () => {
    const result = merge({
      cmsProjects: [
        createCMSProject({
          source_type: "github",
          github_repo_id: 101,
          title: "Custom Project Title",
        }),
      ],
      githubRepositories: [createRepository()],
    });

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe(
      "Custom Project Title"
    );
    expect(result[0].stars).toBe(5);
    expect(result[0].forks).toBe(2);
  });

  it("excludes hidden CMS-linked GitHub projects", () => {
    const result = merge({
      cmsProjects: [
        createCMSProject({
          source_type: "github",
          github_repo_id: 101,
        }),
      ],
      githubRepositories: [createRepository()],
      hiddenGithubRepoIds: ["101"],
    });

    expect(result).toEqual([]);
  });

  it("ignores linked projects without repository IDs", () => {
    const result = merge({
      cmsProjects: [
        createCMSProject({
          source_type: "github",
          github_repo_id: null,
        }),
      ],
    });

    expect(result).toEqual([]);
  });

  it("sorts featured projects first", () => {
    const result = merge({
      cmsProjects: [
        createCMSProject({
          id: "1",
          title: "Regular",
          display_order: 1,
        }),
        createCMSProject({
          id: "2",
          title: "Featured",
          is_featured: true,
          display_order: 99,
        }),
      ],
    });

    expect(result[0].title).toBe("Featured");
  });

  it("sorts projects by display order", () => {
    const result = merge({
      cmsProjects: [
        createCMSProject({
          id: "1",
          title: "Second",
          display_order: 2,
        }),
        createCMSProject({
          id: "2",
          title: "First",
          display_order: 1,
        }),
      ],
    });

    expect(result.map((project) => project.title))
      .toEqual(["First", "Second"]);
  });

  it("removes duplicate technologies", () => {
    const result = merge({
      cmsProjects: [
        createCMSProject({
          technologies: [
            "Python",
            "Python",
            "Pandas",
            "",
          ],
        }),
      ],
    });

    expect(result[0].technologies).toEqual([
      "Python",
      "Pandas",
    ]);
  });

  it("preserves safe local CMS project images", () => {
    const result = merge({
      cmsProjects: [
        createCMSProject({
          image_url: "/images/project.webp",
        }),
      ],
    });

    expect(result[0].imageUrl).toBe(
      "/images/project.webp"
    );
  });

  it("rejects traversal in local CMS project images", () => {
    const result = merge({
      cmsProjects: [
        createCMSProject({
          image_url: "/images/../private.webp",
        }),
      ],
    });

    expect(result[0].imageUrl).toBeNull();
  });

  it("rejects unsafe project URLs", () => {
    const result = merge({
      cmsProjects: [
        createCMSProject({
          github_url: "javascript:alert(1)",
          demo_url: "data:text/html,test",
          image_url: "file:///private/file",
        }),
      ],
    });

    expect(result[0].githubUrl).toBeNull();
    expect(result[0].demoUrl).toBeNull();
    expect(result[0].imageUrl).toBeNull();
  });

  it("deduplicates repeated GitHub repository IDs", () => {
    const result = merge({
      githubRepositories: [
        createRepository(),
        createRepository(),
      ],
    });

    expect(result).toHaveLength(1);
  });

  it("retains published CMS-linked records without GitHub API data", () => {
    const result = merge({
      cmsProjects: [
        createCMSProject({
          source_type: "github",
          github_repo_id: 101,
        }),
      ],
      githubRepositories: [],
    });

    expect(result).toHaveLength(1);
    expect(result[0].stars).toBeNull();
  });
});
