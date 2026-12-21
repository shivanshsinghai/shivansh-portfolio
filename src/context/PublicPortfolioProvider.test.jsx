
import { StrictMode } from "react";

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

import PublicPortfolioProvider from "./PublicPortfolioProvider";
import usePublicPortfolio from "../hooks/usePublicPortfolio";

import {
  getPublicPortfolio,
} from "../services/public/portfolioService";

// ============================================
// MOCK PUBLIC DATA SERVICE
// ============================================

vi.mock("../services/public/portfolioService", () => ({
  getPublicPortfolio: vi.fn(),
}));

// ============================================
// TEST HELPERS
// ============================================

function createResult(overrides = {}) {
  return {
    data: {
      profile: {
        id: "profile-1",
        full_name: "Test User",
      },
      skills: [],
      education: [],
      training: [],
      certifications: [],
      projects: [],
      publications: [],
      hiddenGithubRepoIds: [],
    },

    errors: {},
    status: "success",
    successfulRequests: 8,
    failedRequests: 0,
    totalRequests: 8,
    fetchedAt: "2026-12-21T10:00:00Z",

    ...overrides,
  };
}

function createDeferred() {
  let resolve;
  let reject;

  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return {
    promise,
    resolve,
    reject,
  };
}

function ProviderWrapper({ children }) {
  return (
    <PublicPortfolioProvider>
      {children}
    </PublicPortfolioProvider>
  );
}

function StrictProviderWrapper({ children }) {
  return (
    <StrictMode>
      <PublicPortfolioProvider>
        {children}
      </PublicPortfolioProvider>
    </StrictMode>
  );
}

function renderPortfolio() {
  return renderHook(
    () => usePublicPortfolio(),
    { wrapper: ProviderWrapper }
  );
}

beforeEach(() => {
  vi.mocked(getPublicPortfolio).mockReset();

  vi.mocked(getPublicPortfolio)
    .mockResolvedValue(createResult());
});

// ============================================
// INITIAL LOADING AND SUCCESS
// ============================================

describe("PublicPortfolioProvider initialization", () => {
  it("starts with an empty loading state", () => {
    const { result } = renderPortfolio();

    expect(result.current.loading).toBe(true);
    expect(result.current.refreshing).toBe(false);
    expect(result.current.status).toBe("loading");

    expect(result.current.data.profile).toBeNull();
    expect(result.current.data.projects).toBeNull();

    expect(result.current.error).toBeNull();
    expect(result.current.fetchedAt).toBeNull();
  });

  it("automatically loads portfolio data", async () => {
    const { result } = renderPortfolio();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(getPublicPortfolio)
      .toHaveBeenCalledTimes(1);

    expect(result.current.data.profile.full_name)
      .toBe("Test User");
  });

  it("exposes successful request metadata", async () => {
    const { result } = renderPortfolio();

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.status).toBe("success");
    expect(result.current.isPartial).toBe(false);
    expect(result.current.isError).toBe(false);

    expect(result.current.successfulRequests).toBe(8);
    expect(result.current.failedRequests).toBe(0);
    expect(result.current.totalRequests).toBe(8);

    expect(result.current.fetchedAt).toBe(
      "2026-12-21T10:00:00Z"
    );
  });

  it("passes an abort signal to the data service", async () => {
    renderPortfolio();

    await waitFor(() => {
      expect(getPublicPortfolio)
        .toHaveBeenCalledWith({
          signal: expect.any(AbortSignal),
        });
    });
  });

  it("supports React Strict Mode initialization", async () => {
    const { result } = renderHook(
      () => usePublicPortfolio(),
      { wrapper: StrictProviderWrapper }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data.profile.full_name)
      .toBe("Test User");
  });
});

// ============================================
// PARTIAL AND COMPLETE FAILURES
// ============================================

describe("PublicPortfolioProvider error handling", () => {
  it("preserves successful resources during partial failure", async () => {
    const response = createResult();

    vi.mocked(getPublicPortfolio)
      .mockResolvedValue(
        createResult({
          status: "partial",
          successfulRequests: 7,
          failedRequests: 1,

          data: {
            ...response.data,
            projects: null,
          },

          errors: {
            projects: "Unable to load projects.",
          },
        })
      );

    const { result } = renderPortfolio();

    await waitFor(() => {
      expect(result.current.isPartial).toBe(true);
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.isSuccess).toBe(false);

    expect(result.current.data.profile.full_name)
      .toBe("Test User");

    expect(result.current.data.projects).toBeNull();

    expect(result.current.errors.projects)
      .toBe("Unable to load projects.");
  });

  it("handles complete service failure responses", async () => {
    vi.mocked(getPublicPortfolio)
      .mockResolvedValue(
        createResult({
          status: "error",
          successfulRequests: 0,
          failedRequests: 8,

          data: {
            profile: null,
            skills: null,
            education: null,
            training: null,
            certifications: null,
            projects: null,
            publications: null,
            hiddenGithubRepoIds: null,
          },

          errors: {
            profile: "Unable to load profile.",
          },
        })
      );

    const { result } = renderPortfolio();

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.failedRequests).toBe(8);
    expect(result.current.data.profile).toBeNull();
  });

  it("handles unexpected service rejection safely", async () => {
    vi.mocked(getPublicPortfolio)
      .mockRejectedValue(
        new Error("Sensitive internal error")
      );

    const { result } = renderPortfolio();

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.refreshing).toBe(false);

    expect(result.current.error).toBe(
      "Unable to load portfolio content. Please try again."
    );

    expect(result.current.error)
      .not.toContain("Sensitive internal error");

    expect(result.current.failedRequests).toBe(8);
    expect(result.current.data.profile).toBeNull();
  });
});

// ============================================
// REFRESH BEHAVIOUR
// ============================================

describe("PublicPortfolioProvider refresh", () => {
  it("loads updated portfolio information", async () => {
    const { result } = renderPortfolio();

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    const updatedResponse = createResult();

    updatedResponse.data.profile.full_name =
      "Updated User";

    vi.mocked(getPublicPortfolio)
      .mockResolvedValue(updatedResponse);

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.data.profile.full_name)
      .toBe("Updated User");

    expect(getPublicPortfolio)
      .toHaveBeenCalledTimes(2);
  });

  it("clears previous content while refreshing", async () => {
    const { result } = renderPortfolio();

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    const deferred = createDeferred();

    vi.mocked(getPublicPortfolio)
      .mockReturnValue(deferred.promise);

    let refreshPromise;

    act(() => {
      refreshPromise = result.current.refresh();
    });

    expect(result.current.loading).toBe(true);
    expect(result.current.refreshing).toBe(true);

    expect(result.current.data.profile).toBeNull();
    expect(result.current.data.projects).toBeNull();

    await act(async () => {
      deferred.resolve(createResult());
      await refreshPromise;
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.refreshing).toBe(false);
    expect(result.current.isSuccess).toBe(true);
  });

  it("does not restore stale content after refresh failure", async () => {
    const { result } = renderPortfolio();

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    vi.mocked(getPublicPortfolio)
      .mockRejectedValue(
        new Error("Network unavailable")
      );

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.isError).toBe(true);
    expect(result.current.data.profile).toBeNull();
    expect(result.current.data.projects).toBeNull();
  });

  it("recovers successfully after an initial failure", async () => {
    vi.mocked(getPublicPortfolio)
      .mockRejectedValueOnce(
        new Error("Temporary failure")
      );

    const { result } = renderPortfolio();

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.isSuccess).toBe(true);
    expect(result.current.error).toBeNull();

    expect(result.current.data.profile.full_name)
      .toBe("Test User");
  });

  it("returns the successful refresh response", async () => {
    const { result } = renderPortfolio();

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    const response = createResult();

    vi.mocked(getPublicPortfolio)
      .mockResolvedValue(response);

    let returnedValue;

    await act(async () => {
      returnedValue =
        await result.current.refresh();
    });

    expect(returnedValue).toEqual(response);
  });
});

// ============================================
// CONCURRENT REQUEST PROTECTION
// ============================================

describe("PublicPortfolioProvider request protection", () => {
  it("cancels the previous request when refreshing", async () => {
    const firstRequest = createDeferred();

    vi.mocked(getPublicPortfolio)
      .mockReturnValueOnce(firstRequest.promise);

    const { result } = renderPortfolio();

    await waitFor(() => {
      expect(getPublicPortfolio)
        .toHaveBeenCalledTimes(1);
    });

    const firstSignal =
      getPublicPortfolio.mock.calls[0][0].signal;

    await act(async () => {
      await result.current.refresh();
    });

    expect(firstSignal.aborted).toBe(true);

    await act(async () => {
      firstRequest.resolve(createResult());
      await firstRequest.promise;
    });

    expect(result.current.isSuccess).toBe(true);
  });

  it("prevents older responses from overwriting newer data", async () => {
    const firstRequest = createDeferred();

    vi.mocked(getPublicPortfolio)
      .mockReturnValueOnce(firstRequest.promise);

    const { result } = renderPortfolio();

    await waitFor(() => {
      expect(getPublicPortfolio)
        .toHaveBeenCalledTimes(1);
    });

    const latestResponse = createResult();

    latestResponse.data.profile.full_name =
      "Latest Profile";

    vi.mocked(getPublicPortfolio)
      .mockResolvedValue(latestResponse);

    await act(async () => {
      await result.current.refresh();
    });

    const outdatedResponse = createResult();

    outdatedResponse.data.profile.full_name =
      "Outdated Profile";

    await act(async () => {
      firstRequest.resolve(outdatedResponse);
      await firstRequest.promise;
    });

    expect(result.current.data.profile.full_name)
      .toBe("Latest Profile");
  });

  it("ignores errors from cancelled requests", async () => {
    const firstRequest = createDeferred();

    vi.mocked(getPublicPortfolio)
      .mockReturnValueOnce(firstRequest.promise);

    const { result } = renderPortfolio();

    await waitFor(() => {
      expect(getPublicPortfolio)
        .toHaveBeenCalledTimes(1);
    });

    await act(async () => {
      await result.current.refresh();
    });

    await act(async () => {
      firstRequest.reject(
        new Error("Cancelled request failed")
      );

      await firstRequest.promise.catch(() => {});
    });

    expect(result.current.isSuccess).toBe(true);
    expect(result.current.error).toBeNull();
  });
});

// ============================================
// UNMOUNT AND LIFECYCLE PROTECTION
// ============================================

describe("PublicPortfolioProvider lifecycle", () => {
  it("aborts active requests when unmounted", async () => {
    const deferred = createDeferred();

    vi.mocked(getPublicPortfolio)
      .mockReturnValue(deferred.promise);

    const { unmount } = renderPortfolio();

    await waitFor(() => {
      expect(getPublicPortfolio)
        .toHaveBeenCalledTimes(1);
    });

    const signal =
      getPublicPortfolio.mock.calls[0][0].signal;

    unmount();

    expect(signal.aborted).toBe(true);

    await act(async () => {
      deferred.resolve(createResult());
      await deferred.promise;
    });
  });

  it("does not fetch after the provider is unmounted", async () => {
    const { result, unmount } = renderPortfolio();

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    const refresh = result.current.refresh;

    unmount();

    await refresh();

    expect(getPublicPortfolio)
      .toHaveBeenCalledTimes(1);
  });
});
