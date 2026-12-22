
import { getSafeUrl } from "../../utils/cmsValidation";

// ============================================
// GITHUB PUBLIC REPOSITORIES
// ============================================

export async function getGithubRepositories(
  username,
  { signal } = {}
) {
  if (!username) return [];

  if (!/^[a-zA-Z0-9-]{1,39}$/.test(username)) {
    throw new Error("Invalid GitHub username.");
  }

  const repositories = [];
  let page = 1;

  while (true) {
    const url = new URL(
      `https://api.github.com/users/${username}/repos`
    );

    url.searchParams.set("per_page", "100");
    url.searchParams.set("page", String(page));
    url.searchParams.set("sort", "updated");
    url.searchParams.set("direction", "desc");
    url.searchParams.set("type", "owner");

    const response = await fetch(url, {
      signal,
      headers: {
        Accept: "application/vnd.github+json",
      },
    });

    if (response.status === 403 ||
        response.status === 429) {
      throw new Error(
        "GitHub is temporarily unavailable or its rate limit has been reached."
      );
    }

    if (!response.ok) {
      throw new Error(
        "Unable to load GitHub repositories."
      );
    }

    const records = await response.json();

    if (!Array.isArray(records)) {
      throw new Error(
        "Invalid GitHub repository response."
      );
    }

    repositories.push(...records);

    if (records.length < 100) break;

    if (page >= 100) throw new Error("GitHub repository pagination limit reached.");
    page += 1;
  }

return repositories.filter(
  (repository) =>
    repository?.private === false &&
    !repository.fork &&
    !repository.archived &&
    (typeof repository.name === "string" ? repository.name.toLowerCase() : null) !==
      username.toLowerCase() &&
    (typeof repository.owner?.login === "string" ? repository.owner.login.toLowerCase() : null) ===
      username.toLowerCase() &&
    Number.isSafeInteger(repository.id) &&
    repository.id > 0
);
}

// ============================================
// NORMALIZE GITHUB REPOSITORIES
// ============================================

function normalizeGithubRepository(repository) {
  return {
    id: `github-${repository.id}`,

    githubRepoId: String(repository.id),

    source: "github",

    title: repository.name
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (char) =>
        char.toUpperCase()
      ),

    description:
      repository.description || "",

    githubUrl: getSafeUrl(
      repository.html_url
    ),

    demoUrl: getSafeUrl(
      repository.homepage
    ),

    imageUrl: null,

    language: repository.language || "",

    technologies: [
      ...new Set(
        [
          repository.language,
          ...(Array.isArray(repository.topics)
            ? repository.topics
            : []),
        ].filter(Boolean)
      ),
    ],

    stars: repository.stargazers_count ?? 0,

    forks: repository.forks_count ?? 0,

    featured: false,

    displayOrder: Number.MAX_SAFE_INTEGER,

    updatedAt: repository.updated_at || "",
  };
}

// ============================================
// NORMALIZE CMS PROJECTS
// ============================================

function normalizeCMSProject(project) {
  return {
    id: `cms-${project.id}`,

    githubRepoId:
      project.github_repo_id == null
        ? null
        : String(project.github_repo_id),

    source: project.source_type,

    title: project.title,

    description: project.description || "",

    githubUrl: getSafeUrl(
      project.github_url
    ),

    demoUrl: getSafeUrl(
      project.demo_url
    ),

    imageUrl: getSafeUrl(project.image_url, { allowLocal: true }),

    language: project.language || "",

    technologies: Array.isArray(
      project.technologies
    )
      ? [...new Set(
          project.technologies.filter(Boolean)
        )]
      : [],

    stars: null,

    forks: null,

    featured: project.is_featured === true,

    displayOrder:
      project.display_order ??
      Number.MAX_SAFE_INTEGER,

    updatedAt: "",
  };
}

// ============================================
// MERGE CMS AND GITHUB PROJECTS
// ============================================

export function mergePublicProjects({
  cmsProjects,
  githubRepositories,
  hiddenGithubRepoIds,
}) {
  if (!Array.isArray(cmsProjects)) {
    throw new Error(
      "Published project data is unavailable."
    );
  }

  const visibilityVerified = Array.isArray(
    hiddenGithubRepoIds
  );

  const hiddenIds = new Set(
    visibilityVerified
      ? hiddenGithubRepoIds.map(String)
      : []
  );

  const projects = new Map();

  // GitHub repositories are included only
  // when their visibility can be verified.

  if (visibilityVerified) {
    for (const repository of
      githubRepositories ?? []) {

      const repoId = String(repository.id);

      if (hiddenIds.has(repoId)) continue;

      projects.set(
        `github-${repoId}`,
        normalizeGithubRepository(repository)
      );
    }
  }

  // Published CMS records override GitHub
  // information for linked repositories.

  for (const record of cmsProjects) {
    const project = normalizeCMSProject(record);

    if (project.source === "github") {
      if (!project.githubRepoId) continue;

      if (hiddenIds.has(project.githubRepoId)) {
        continue;
      }

      const key =
        `github-${project.githubRepoId}`;

      const existing = projects.get(key);

      projects.set(key, {
        ...project,
        stars: existing?.stars ?? null,
        forks: existing?.forks ?? null,
        updatedAt: existing?.updatedAt ?? "",
      });

    } else if (project.source === "manual") {
      projects.set(project.id, project);
    }
  }

  // Featured projects first, followed by
  // CMS display order and repository activity.

  return [...projects.values()].sort(
    (a, b) =>
      Number(b.featured) -
        Number(a.featured) ||

      a.displayOrder - b.displayOrder ||

      b.updatedAt.localeCompare(a.updatedAt) ||

      a.title.localeCompare(b.title)
  );
}
