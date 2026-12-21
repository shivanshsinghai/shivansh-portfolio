
import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import {
  render,
  screen,
  fireEvent,
} from "@testing-library/react";

import PublicSectionState from "./PublicSectionState";

// ============================================
// TEST HELPER
// ============================================

function renderSection(overrides = {}) {
  return render(
    <PublicSectionState
      id="projects"
      title="Projects"
      {...overrides}
    />
  );
}

// ============================================
// BASIC RENDERING
// ============================================

describe("PublicSectionState rendering", () => {
  it("renders the section heading", () => {
    renderSection();

    expect(
      screen.getByRole("heading", {
        name: "Projects",
        level: 2,
      })
    ).toBeInTheDocument();
  });

  it("preserves the section ID for navigation", () => {
    const { container } = renderSection();

    expect(
      container.querySelector("section#projects")
    ).toBeInTheDocument();
  });

  it("supports custom section titles", () => {
    renderSection({
      title: "Professional Credentials",
    });

    expect(
      screen.getByRole("heading", {
        name: "Professional Credentials",
      })
    ).toBeInTheDocument();
  });
});

// ============================================
// LOADING STATE
// ============================================

describe("PublicSectionState loading", () => {
  it("displays the loading message", () => {
    renderSection({ loading: true });

    expect(
      screen.getByText("Loading content...")
    ).toBeInTheDocument();
  });

  it("marks the section as busy while loading", () => {
    const { container } = renderSection({
      loading: true,
    });

    expect(
      container.querySelector("section")
    ).toHaveAttribute("aria-busy", "true");
  });

  it("provides an accessible loading status", () => {
    renderSection({ loading: true });

    expect(
      screen.getByRole("status")
    ).toHaveTextContent("Loading content...");
  });

  it("does not display empty content while loading", () => {
    renderSection({ loading: true });

    expect(
      screen.queryByText(
        "No published content is available."
      )
    ).not.toBeInTheDocument();
  });

  it("prioritizes loading content over error content", () => {
    renderSection({
      loading: true,
      error: "Unable to load projects.",
      onRetry: vi.fn(),
    });

    expect(
      screen.getByText("Loading content...")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Unable to load projects.")
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("button")
    ).not.toBeInTheDocument();
  });
});

// ============================================
// ERROR AND RETRY STATE
// ============================================

describe("PublicSectionState errors", () => {
  it("displays the supplied error message", () => {
    renderSection({
      error: "Unable to load projects.",
    });

    expect(
      screen.getByRole("alert")
    ).toHaveTextContent(
      "Unable to load projects."
    );
  });

  it("displays the retry button when provided", () => {
    renderSection({
      error: "Network unavailable.",
      onRetry: vi.fn(),
    });

    expect(
      screen.getByRole("button", {
        name: "Try Again",
      })
    ).toBeInTheDocument();
  });

  it("calls the retry handler when clicked", () => {
    const onRetry = vi.fn();

    renderSection({
      error: "Network unavailable.",
      onRetry,
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: "Try Again",
      })
    );

    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("does not render a retry button without a handler", () => {
    renderSection({
      error: "Content unavailable.",
    });

    expect(
      screen.queryByRole("button")
    ).not.toBeInTheDocument();
  });

  it("uses a non-submit retry button", () => {
    renderSection({
      error: "Content unavailable.",
      onRetry: vi.fn(),
    });

    expect(
      screen.getByRole("button", {
        name: "Try Again",
      })
    ).toHaveAttribute("type", "button");
  });
});

// ============================================
// EMPTY STATE
// ============================================

describe("PublicSectionState empty content", () => {
  it("displays the default empty message", () => {
    renderSection();

    expect(
      screen.getByText(
        "No published content is available."
      )
    ).toBeInTheDocument();
  });

  it("supports a custom empty message", () => {
    renderSection({
      emptyMessage: "No projects published yet.",
    });

    expect(
      screen.getByText(
        "No projects published yet."
      )
    ).toBeInTheDocument();
  });

  it("does not mark an empty section as busy", () => {
    const { container } = renderSection();

    expect(
      container.querySelector("section")
    ).toHaveAttribute("aria-busy", "false");
  });

  it("does not display retry controls in the empty state", () => {
    renderSection({
      onRetry: vi.fn(),
    });

    expect(
      screen.queryByRole("button")
    ).not.toBeInTheDocument();
  });
});

// ============================================
// STATE TRANSITIONS
// ============================================

describe("PublicSectionState transitions", () => {
  it("transitions from loading to error", () => {
    const { rerender } = renderSection({
      loading: true,
    });

    rerender(
      <PublicSectionState
        id="projects"
        title="Projects"
        loading={false}
        error="Request failed."
      />
    );

    expect(
      screen.queryByText("Loading content...")
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole("alert")
    ).toHaveTextContent("Request failed.");
  });

  it("transitions from error to an empty state", () => {
    const { rerender } = renderSection({
      error: "Request failed.",
      onRetry: vi.fn(),
    });

    rerender(
      <PublicSectionState
        id="projects"
        title="Projects"
        emptyMessage="No projects available."
      />
    );

    expect(
      screen.queryByRole("alert")
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole("status")
    ).toHaveTextContent("No projects available.");

    expect(
      screen.queryByRole("button")
    ).not.toBeInTheDocument();
  });
});
