// src/services/public/portfolioService.js

import {
  publicSupabase as supabase,
} from "../../lib/publicSupabaseClient";

const PAGE_SIZE = 500;

// Explicit public column selections

const COLUMNS = Object.freeze({
  profile: `
    id, full_name, short_name, title, roles,
    tagline, location, email, profile_image_url,
    resume_url, resume_storage_path, github_url, github_username,
    linkedin_url, availability, about, interests, is_published
  `,

  skill_categories: `
    id, name, icon, theme, is_learning,
    display_order
  `,

  skills: `
    id, category_id, name, display_order
  `,

  education: `
    id, degree, institution, location,
    graduation_year, display_order
  `,

  training: `
    id, title, institution, location,
    start_date, end_date, is_ongoing,
    description, display_order
  `,

  certifications: `
    id, title, issuer, platform, issued_date,
    duration_hours, credential_id,
    credential_url, description, skills,
    display_order
  `,

  projects: `
    id, github_repo_id, source_type, title,
    description, github_url, demo_url,
    image_url, language, technologies,
    is_featured, display_order
  `,

  publications: `
    id, title, subtitle, author, category,
    publication_type, publication_date,
    genre, description, chapters, pages,
    themes, cover_image_url, pdf_url, pdf_storage_path,
    download_filename, is_free,
    allow_download, display_order, is_published
  `,
});


// PUBLIC DATA ERROR

export class PublicDataError extends Error {
  constructor(resource) {
    super(`Unable to load ${resource}. Please try again.`);

    this.name = "PublicDataError";
    this.resource = resource;
  }
}


// REQUEST HELPERS

function ensureActive(signal) {
  if (signal?.aborted) {
    throw new DOMException(
      "Request cancelled.",
      "AbortError"
    );
  }
}

async function execute(query, resource, signal) {
  ensureActive(signal);

  try {
    const response = await (
      signal ? query.abortSignal(signal) : query
    );

    ensureActive(signal);

    if (response.error) {
      throw new PublicDataError(resource);
    }

    return response.data;
  } catch (error) {
    ensureActive(signal);

    if (error instanceof PublicDataError) {
      throw error;
    }

    throw new PublicDataError(resource);
  }
}


// PUBLISHED RECORDS

async function getPublishedRecords(
  table,
  { signal } = {}
) {
  const records = [];

  let offset = 0;

  while (true) {
    ensureActive(signal);

    let query = supabase
      .from(table)
      .select(COLUMNS[table])
      .eq("is_published", true);

    if (table === "projects") {
      query = query.order("is_featured", {
        ascending: false,
      });
    }

    query = query
      .order("display_order", {
        ascending: true,
      })
      .order("id", {
        ascending: true,
      })
      .range(offset, offset + PAGE_SIZE - 1);

    const data = await execute(
      query,
      table,
      signal
    );

    if (!Array.isArray(data)) {
      throw new PublicDataError(table);
    }

    records.push(...data);

    if (data.length < PAGE_SIZE) {
      break;
    }

    offset += PAGE_SIZE;
  }

  return records;
}


// PERSONAL PROFILE

export async function getPublicProfile(
  { signal } = {}
) {
  const query = supabase
    .from("profile")
    .select(COLUMNS.profile)
    .eq("singleton", true)
    .eq("is_published", true)
    .maybeSingle();

  return execute(query, "profile", signal);
}


// SKILLS AND CATEGORIES

export async function getPublicSkills(
  options = {}
) {
  const [categories, skills] = await Promise.all([
    getPublishedRecords("skill_categories", options),
    getPublishedRecords("skills", options),
  ]);

  const skillsByCategory = new Map();

  for (const skill of skills) {
    const items =
      skillsByCategory.get(skill.category_id) ?? [];

    items.push(skill);

    skillsByCategory.set(
      skill.category_id,
      items
    );
  }

  return categories.map((category) => ({
    ...category,
    skills: skillsByCategory.get(category.id) ?? [],
  }));
}


// EDUCATION AND TRAINING

export function getPublicEducation(options = {}) {
  return getPublishedRecords("education", options);
}

export function getPublicTraining(options = {}) {
  return getPublishedRecords("training", options);
}


// CERTIFICATIONS

export function getPublicCertifications(
  options = {}
) {
  return getPublishedRecords(
    "certifications",
    options
  );
}


// PROJECTS

export function getPublicProjects(options = {}) {
  return getPublishedRecords("projects", options);
}


// HIDDEN GITHUB REPOSITORIES

export async function getHiddenGithubRepoIds(
  { signal } = {}
) {
  const query = supabase.rpc(
    "get_hidden_github_repo_ids"
  );

  const data = await execute(
    query,
    "GitHub visibility settings",
    signal
  );

  if (!Array.isArray(data)) {
    throw new PublicDataError(
      "GitHub visibility settings"
    );
  }

  return data.map((record) => {
    const id = String(record.github_repo_id);

    if (
      !/^[1-9]\d*$/.test(id) ||
      !Number.isSafeInteger(Number(id))
    ) {
      throw new PublicDataError(
        "GitHub visibility settings"
      );
    }

    return id;
  });
}


// PUBLICATIONS

export function getPublicPublications(
  options = {}
) {
  return getPublishedRecords(
    "publications",
    options
  );
}


// CONSOLIDATED PUBLIC PORTFOLIO

export async function getPublicPortfolio(
  options = {}
) {
  const resources = {
    profile: getPublicProfile,
    skills: getPublicSkills,
    education: getPublicEducation,
    training: getPublicTraining,
    certifications: getPublicCertifications,
    projects: getPublicProjects,
    publications: getPublicPublications,
    hiddenGithubRepoIds: getHiddenGithubRepoIds,
  };

  const entries = Object.entries(resources);

  const results = await Promise.allSettled(
    entries.map(([, fetchResource]) =>
      fetchResource(options)
    )
  );

  ensureActive(options.signal);

  const data = {};
  const errors = {};

  let successfulRequests = 0;

  results.forEach((result, index) => {
    const [resource] = entries[index];

    if (result.status === "fulfilled") {
      data[resource] = result.value;
      errors[resource] = null;

      successfulRequests += 1;
    } else {
      data[resource] = null;

      errors[resource] =
        result.reason instanceof PublicDataError
          ? result.reason.message
          : `Unable to load ${resource}.`;
    }
  });

  const totalRequests = entries.length;

  return {
    data,
    errors,

    status:
      successfulRequests === totalRequests
        ? "success"
        : successfulRequests === 0
          ? "error"
          : "partial",

    successfulRequests,
    failedRequests:
      totalRequests - successfulRequests,

    totalRequests,
    fetchedAt: new Date().toISOString(),
  };
}
