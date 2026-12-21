
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

import { renderHook } from "@testing-library/react";

import usePublicProfile from "./usePublicProfile";
import usePublicPortfolio from "./usePublicPortfolio";

vi.mock("./usePublicPortfolio", () => ({
  default: vi.fn(),
}));

function createProfile(overrides = {}) {
  return {
    id: "profile-1",
    full_name: "Test User",
    short_name: "TU",
    title: "Data Scientist",
    roles: ["Python Developer", "Data Analyst"],
    tagline: "Turning data into insights",
    location: "Bengaluru, India",
    email: "test@example.com",
    profile_image_url: "/images/profile.webp",
    resume_url: "/documents/resume.pdf",
    github_url: "https://github.com/testuser",
    github_username: "testuser",
    linkedin_url: "https://www.linkedin.com/in/testuser",
    availability: "Open to Opportunities",
    about: ["Test biography"],
    interests: ["Artificial Intelligence"],
    ...overrides,
  };
}

function createContext(overrides = {}) {
  return {
    data: {
      profile: createProfile(),
    },
    errors: {},
    loading: false,
    refreshing: false,
    error: null,
    refresh: vi.fn(),
    ...overrides,
  };
}

beforeEach(() => {
  vi.mocked(usePublicPortfolio).mockReset();

  vi.mocked(usePublicPortfolio)
    .mockReturnValue(createContext());
});

describe("usePublicProfile", () => {
  it("maps database fields to public profile fields", () => {
    const { result } = renderHook(usePublicProfile);

    expect(result.current.personalInfo)
      .toMatchObject({
        id: "profile-1",
        name: "Test User",
        shortName: "TU",
        title: "Data Scientist",
        tagline: "Turning data into insights",
        githubUsername: "testuser",
        location: "Bengaluru, India",
        email: "test@example.com",
        availability: "Open to Opportunities",
      });
  });

  it("returns null when the profile is unavailable", () => {
    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          data: { profile: null },
        })
      );

    const { result } = renderHook(usePublicProfile);

    expect(result.current.personalInfo).toBeNull();
  });

  it("removes invalid and empty roles", () => {
    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          data: {
            profile: createProfile({
              roles: ["Python", "", " ", null, 123],
            }),
          },
        })
      );

    const { result } = renderHook(usePublicProfile);

    expect(result.current.personalInfo.roles)
      .toEqual(["Python"]);
  });

  it("handles malformed array fields", () => {
    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          data: {
            profile: createProfile({
              roles: null,
              about: "Invalid array",
              interests: {},
            }),
          },
        })
      );

    const { result } = renderHook(usePublicProfile);

    expect(result.current.personalInfo.roles)
      .toEqual([]);

    expect(result.current.personalInfo.about)
      .toEqual([]);

    expect(result.current.personalInfo.interests)
      .toEqual([]);
  });

  it("preserves valid local media URLs", () => {
    const { result } = renderHook(usePublicProfile);

    expect(result.current.personalInfo.profileImage)
      .toBe("/images/profile.webp");

    expect(result.current.personalInfo.resume)
      .toBe("/documents/resume.pdf");
  });

  it("preserves valid external social URLs", () => {
    const { result } = renderHook(usePublicProfile);

    expect(result.current.personalInfo.github)
      .toBe("https://github.com/testuser");

    expect(result.current.personalInfo.linkedin)
      .toBe("https://www.linkedin.com/in/testuser");
  });

  it("rejects unsafe profile URLs", () => {
    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          data: {
            profile: createProfile({
              github_url: "javascript:alert(1)",
              linkedin_url: "data:text/html,test",
              profile_image_url: "file:///private/file",
              resume_url: "/documents/../secret.pdf",
            }),
          },
        })
      );

    const { result } = renderHook(usePublicProfile);

    expect(result.current.personalInfo.github)
      .toBeNull();

    expect(result.current.personalInfo.linkedin)
      .toBeNull();

    expect(result.current.personalInfo.profileImage)
      .toBeNull();

    expect(result.current.personalInfo.resume)
      .toBeNull();
  });

  it("provides defaults for missing optional fields", () => {
    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          data: {
            profile: createProfile({
              tagline: null,
              location: null,
              email: null,
              availability: null,
              github_username: null,
            }),
          },
        })
      );

    const { result } = renderHook(usePublicProfile);

    expect(result.current.personalInfo)
      .toMatchObject({
        tagline: "",
        location: "",
        email: "",
        availability: "",
        githubUsername: "",
      });
  });

  it("prioritizes profile-specific errors", () => {
    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          errors: {
            profile: "Profile unavailable",
          },
          error: "General error",
        })
      );

    const { result } = renderHook(usePublicProfile);

    expect(result.current.error)
      .toBe("Profile unavailable");
  });

  it("uses the general error when no profile error exists", () => {
    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          error: "General error",
        })
      );

    const { result } = renderHook(usePublicProfile);

    expect(result.current.error)
      .toBe("General error");
  });

  it("exposes loading and refreshing states", () => {
    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          loading: true,
          refreshing: true,
        })
      );

    const { result } = renderHook(usePublicProfile);

    expect(result.current.loading).toBe(true);
    expect(result.current.refreshing).toBe(true);
  });

  it("exposes the provider refresh function", () => {
    const refresh = vi.fn();

    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({ refresh })
      );

    const { result } = renderHook(usePublicProfile);

    result.current.refresh();

    expect(refresh).toHaveBeenCalledOnce();
  });

  it("updates mapped information when profile data changes", () => {
    const { result, rerender } =
      renderHook(usePublicProfile);

    vi.mocked(usePublicPortfolio)
      .mockReturnValue(
        createContext({
          data: {
            profile: createProfile({
              full_name: "Updated User",
            }),
          },
        })
      );

    rerender();

    expect(result.current.personalInfo.name)
      .toBe("Updated User");
  });
});
