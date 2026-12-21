
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

const { mockFrom, mockRpc } = vi.hoisted(() => ({
  mockFrom: vi.fn(),
  mockRpc: vi.fn(),
}));

vi.mock("../../lib/publicSupabaseClient", () => ({
  publicSupabase: {
    from: mockFrom,
    rpc: mockRpc,
  },
}));

import {
  PublicDataError,
  getPublicProfile,
  getPublicSkills,
  getPublicEducation,
  getPublicTraining,
  getPublicCertifications,
  getPublicProjects,
  getPublicPublications,
  getHiddenGithubRepoIds,
  getPublicPortfolio,
} from "./portfolioService";

// ============================================
// MOCK SUPABASE QUERY BUILDER
// ============================================

function createQuery(data = [], error = null) {
  const query = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    range: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockReturnThis(),
    abortSignal: vi.fn().mockReturnThis(),

    then(resolve, reject) {
      return Promise.resolve({
        data,
        error,
      }).then(resolve, reject);
    },
  };

  return query;
}

beforeEach(() => {
  mockFrom.mockReset();
  mockRpc.mockReset();

  mockFrom.mockImplementation((table) =>
    createQuery(table === "profile" ? null : [])
  );

  mockRpc.mockImplementation(() =>
    createQuery([])
  );
});

// ============================================
// PROFILE TESTS
// ============================================

describe("getPublicProfile", () => {
  it("returns the published profile", async () => {
    const profile = {
      id: "profile-1",
      full_name: "Test User",
      title: "Data Scientist",
    };

    const query = createQuery(profile);

    mockFrom.mockReturnValue(query);

    expect(await getPublicProfile())
      .toEqual(profile);

    expect(mockFrom)
      .toHaveBeenCalledWith("profile");

    expect(query.eq)
      .toHaveBeenCalledWith("singleton", true);

    expect(query.eq)
      .toHaveBeenCalledWith("is_published", true);

    expect(query.maybeSingle)
      .toHaveBeenCalledOnce();
  });

  it("returns null when no published profile exists", async () => {
    mockFrom.mockReturnValue(createQuery(null));

    expect(await getPublicProfile()).toBeNull();
  });

  it("does not select every database column", async () => {
    const query = createQuery(null);

    mockFrom.mockReturnValue(query);

    await getPublicProfile();

    expect(query.select)
      .not.toHaveBeenCalledWith("*");

    expect(query.select)
      .toHaveBeenCalledWith(
        expect.stringContaining("full_name")
      );
  });

  it("converts database errors into safe public errors", async () => {
    mockFrom.mockReturnValue(
      createQuery(null, {
        message: "Internal database details",
      })
    );

    await expect(getPublicProfile())
      .rejects.toThrow(
        "Unable to load profile. Please try again."
      );
  });
});

// ============================================
// PUBLISHED RESOURCE TESTS
// ============================================

describe("Published resource queries", () => {
  const resources = [
    ["education", getPublicEducation],
    ["training", getPublicTraining],
    ["certifications", getPublicCertifications],
    ["projects", getPublicProjects],
    ["publications", getPublicPublications],
  ];

  it.each(resources)(
    "loads only published %s records",
    async (table, fetchResource) => {
      const records = [{ id: "record-1" }];
      const query = createQuery(records);

      mockFrom.mockReturnValue(query);

      expect(await fetchResource())
        .toEqual(records);

      expect(mockFrom)
        .toHaveBeenCalledWith(table);

      expect(query.eq)
        .toHaveBeenCalledWith(
          "is_published",
          true
        );

      expect(query.order)
        .toHaveBeenCalledWith(
          "display_order",
          { ascending: true }
        );

      expect(query.order)
        .toHaveBeenCalledWith(
          "id",
          { ascending: true }
        );

      expect(query.range)
        .toHaveBeenCalledWith(0, 499);
    }
  );

  it("prioritizes featured projects", async () => {
    const query = createQuery([]);

    mockFrom.mockReturnValue(query);

    await getPublicProjects();

    expect(query.order)
      .toHaveBeenNthCalledWith(
        1,
        "is_featured",
        { ascending: false }
      );
  });

  it("returns an empty array for no published records", async () => {
    expect(await getPublicEducation())
      .toEqual([]);
  });

  it("rejects malformed database responses", async () => {
    mockFrom.mockReturnValue(
      createQuery({ invalid: true })
    );

    await expect(getPublicProjects())
      .rejects.toBeInstanceOf(PublicDataError);
  });

  it("supports pagination beyond 500 records", async () => {
    const firstPage = Array.from(
      { length: 500 },
      (_, index) => ({ id: index + 1 })
    );

    const secondPage = [{ id: 501 }];

    const firstQuery = createQuery(firstPage);
    const secondQuery = createQuery(secondPage);

    mockFrom
      .mockReturnValueOnce(firstQuery)
      .mockReturnValueOnce(secondQuery);

    const result = await getPublicEducation();

    expect(result).toHaveLength(501);

    expect(firstQuery.range)
      .toHaveBeenCalledWith(0, 499);

    expect(secondQuery.range)
      .toHaveBeenCalledWith(500, 999);

    expect(mockFrom)
      .toHaveBeenCalledTimes(2);
  });
});

// ============================================
// SKILL GROUPING TESTS
// ============================================

describe("getPublicSkills", () => {
  it("groups skills under their correct categories", async () => {
    const categories = [
      { id: "category-1", name: "Programming" },
      { id: "category-2", name: "Database" },
    ];

    const skills = [
      {
        id: "skill-1",
        category_id: "category-1",
        name: "Python",
      },
      {
        id: "skill-2",
        category_id: "category-1",
        name: "Java",
      },
      {
        id: "skill-3",
        category_id: "category-2",
        name: "SQL",
      },
    ];

    mockFrom.mockImplementation((table) =>
      createQuery(
        table === "skill_categories"
          ? categories
          : skills
      )
    );

    const result = await getPublicSkills();

    expect(result).toHaveLength(2);

    expect(result[0].skills)
      .toEqual([skills[0], skills[1]]);

    expect(result[1].skills)
      .toEqual([skills[2]]);
  });

  it("retains published categories without skills", async () => {
    mockFrom.mockImplementation((table) =>
      createQuery(
        table === "skill_categories"
          ? [{ id: "category-1", name: "Programming" }]
          : []
      )
    );

    const result = await getPublicSkills();

    expect(result[0].skills).toEqual([]);
  });

  it("does not expose skills outside returned categories", async () => {
    mockFrom.mockImplementation((table) =>
      createQuery(
        table === "skill_categories"
          ? [{ id: "category-1", name: "Programming" }]
          : [
              {
                id: "skill-1",
                category_id: "hidden-category",
                name: "Hidden Skill",
              },
            ]
      )
    );

    const result = await getPublicSkills();

    expect(result[0].skills).toEqual([]);
  });

  it("applies published filters to categories and skills", async () => {
    const categoryQuery = createQuery([]);
    const skillQuery = createQuery([]);

    mockFrom.mockImplementation((table) =>
      table === "skill_categories"
        ? categoryQuery
        : skillQuery
    );

    await getPublicSkills();

    expect(categoryQuery.eq)
      .toHaveBeenCalledWith("is_published", true);

    expect(skillQuery.eq)
      .toHaveBeenCalledWith("is_published", true);
  });

  it("rejects when skill retrieval fails", async () => {
    mockFrom.mockImplementation((table) =>
      table === "skill_categories"
        ? createQuery([])
        : createQuery(null, {
            message: "Database error",
          })
    );

    await expect(getPublicSkills())
      .rejects.toBeInstanceOf(PublicDataError);
  });
});

// ============================================
// GITHUB VISIBILITY TESTS
// ============================================

describe("getHiddenGithubRepoIds", () => {
  it("calls the correct public RPC function", async () => {
    await getHiddenGithubRepoIds();

    expect(mockRpc).toHaveBeenCalledWith(
      "get_hidden_github_repo_ids"
    );
  });

  it("normalizes repository IDs into strings", async () => {
    mockRpc.mockReturnValue(
      createQuery([
        { github_repo_id: 101 },
        { github_repo_id: "102" },
      ])
    );

    expect(await getHiddenGithubRepoIds())
      .toEqual(["101", "102"]);
  });

  it("returns an empty array when no repositories are hidden", async () => {
    expect(await getHiddenGithubRepoIds())
      .toEqual([]);
  });

  it("rejects malformed visibility responses", async () => {
    mockRpc.mockReturnValue(createQuery(null));

    await expect(getHiddenGithubRepoIds())
      .rejects.toBeInstanceOf(PublicDataError);
  });

  it.each([
    0,
    -1,
    "invalid",
    "1.5",
    Number.MAX_SAFE_INTEGER + 1,
  ])(
    "rejects invalid repository ID %s",
    async (id) => {
      mockRpc.mockReturnValue(
        createQuery([{ github_repo_id: id }])
      );

      await expect(getHiddenGithubRepoIds())
        .rejects.toBeInstanceOf(PublicDataError);
    }
  );

  it("rejects RPC failures instead of returning an empty hidden list", async () => {
    mockRpc.mockReturnValue(
      createQuery(null, {
        message: "RPC unavailable",
      })
    );

    await expect(getHiddenGithubRepoIds())
      .rejects.toBeInstanceOf(PublicDataError);
  });
});

// ============================================
// REQUEST CANCELLATION TESTS
// ============================================

describe("Request cancellation", () => {
  it("passes the abort signal to Supabase", async () => {
    const controller = new AbortController();
    const query = createQuery([]);

    mockFrom.mockReturnValue(query);

    await getPublicEducation({
      signal: controller.signal,
    });

    expect(query.abortSignal)
      .toHaveBeenCalledWith(controller.signal);
  });

  it("rejects requests cancelled before execution", async () => {
    const controller = new AbortController();

    controller.abort();

    await expect(
      getPublicEducation({
        signal: controller.signal,
      })
    ).rejects.toMatchObject({
      name: "AbortError",
    });

    expect(mockFrom).not.toHaveBeenCalled();
  });

  it("rejects requests cancelled while awaiting a response", async () => {
    const controller = new AbortController();
    const query = createQuery([]);

    query.then = (resolve, reject) => {
      controller.abort();

      return Promise.resolve({
        data: [],
        error: null,
      }).then(resolve, reject);
    };

    mockFrom.mockReturnValue(query);

    await expect(
      getPublicEducation({
        signal: controller.signal,
      })
    ).rejects.toMatchObject({
      name: "AbortError",
    });
  });
});

// ============================================
// CONSOLIDATED PORTFOLIO TESTS
// ============================================

describe("getPublicPortfolio", () => {
  it("returns success when all resources load", async () => {
    const result = await getPublicPortfolio();

    expect(result.status).toBe("success");
    expect(result.successfulRequests).toBe(8);
    expect(result.failedRequests).toBe(0);
    expect(result.totalRequests).toBe(8);
    expect(result.fetchedAt).toBeTruthy();

    expect(Object.keys(result.data))
      .toHaveLength(8);
  });

  it("preserves successful resources when one resource fails", async () => {
    mockFrom.mockImplementation((table) => {
      if (table === "projects") {
        return createQuery(null, {
          message: "Database failure",
        });
      }

      return createQuery(
        table === "profile" ? null : []
      );
    });

    const result = await getPublicPortfolio();

    expect(result.status).toBe("partial");
    expect(result.successfulRequests).toBe(7);
    expect(result.failedRequests).toBe(1);

    expect(result.data.projects).toBeNull();
    expect(result.data.education).toEqual([]);

    expect(result.errors.projects).toBe(
      "Unable to load projects. Please try again."
    );
  });

  it("returns error when every resource fails", async () => {
    mockFrom.mockImplementation(() =>
      createQuery(null, {
        message: "Database unavailable",
      })
    );

    mockRpc.mockImplementation(() =>
      createQuery(null, {
        message: "RPC unavailable",
      })
    );

    const result = await getPublicPortfolio();

    expect(result.status).toBe("error");
    expect(result.successfulRequests).toBe(0);
    expect(result.failedRequests).toBe(8);
  });

  it("distinguishes failed visibility from an empty hidden list", async () => {
    mockRpc.mockReturnValue(
      createQuery(null, {
        message: "Visibility request failed",
      })
    );

    const result = await getPublicPortfolio();

    expect(result.status).toBe("partial");

    expect(result.data.hiddenGithubRepoIds)
      .toBeNull();

    expect(result.errors.hiddenGithubRepoIds)
      .toBeTruthy();
  });

  it("rejects cancelled consolidated requests", async () => {
    const controller = new AbortController();

    controller.abort();

    await expect(
      getPublicPortfolio({
        signal: controller.signal,
      })
    ).rejects.toMatchObject({
      name: "AbortError",
    });
  });
});
