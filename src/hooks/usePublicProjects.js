
import { useEffect, useMemo, useState } from "react";

import usePublicPortfolio from "./usePublicPortfolio";
import usePublicProfile from "./usePublicProfile";

import {
  getGithubRepositories,
  mergePublicProjects,
} from "../services/public/githubService";

export default function usePublicProjects() {
  const {
    data,
    errors,
    loading,
    error,
    refresh,
  } = usePublicPortfolio();

  const { personalInfo } = usePublicProfile();

  const username = personalInfo?.githubUsername || "";

  const visibilityVerified = Array.isArray(
    data.hiddenGithubRepoIds
  );

  const canFetchGithub =
    !loading &&
    Boolean(username) &&
    visibilityVerified &&
    Array.isArray(data.projects);

  const [githubState, setGithubState] = useState({
    username: "",
    repositories: [],
    error: null,
    completed: false,
  });

  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!canFetchGithub) return;

    const controller = new AbortController();

    let active = true;

    async function loadRepositories() {
      try {
        const repositories =
          await getGithubRepositories(username, {
            signal: controller.signal,
          });

        if (!active) return;

        setGithubState({
          username,
          repositories,
          error: null,
          completed: true,
        });

      } catch (caughtError) {
        if (
          !active ||
          controller.signal.aborted
        ) {
          return;
        }

        setGithubState({
          username,
          repositories: [],
          error:
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load GitHub repositories.",
          completed: true,
        });
      }
    }

    loadRepositories();

    return () => {
      active = false;
      controller.abort();
    };

  }, [username, canFetchGithub, retryCount]);

  const githubResultAvailable =
    canFetchGithub &&
    githubState.username === username &&
    githubState.completed;

  const githubLoading =
    canFetchGithub && !githubResultAvailable;

  const githubRepositories =
    githubResultAvailable
      ? githubState.repositories
      : null;

  const githubError =
    githubResultAvailable
      ? githubState.error
      : null;

  const projects = useMemo(() => {
    if (!Array.isArray(data.projects)) {
      return [];
    }

    return mergePublicProjects({
      cmsProjects: data.projects,

      githubRepositories:
        githubRepositories ?? [],

      hiddenGithubRepoIds:
        data.hiddenGithubRepoIds,
    });

  }, [
    data.projects,
    data.hiddenGithubRepoIds,
    githubRepositories,
  ]);

  const cmsError = errors.projects ?? error;

  const visibilityError =
    !loading &&
    Boolean(username) &&
    !visibilityVerified
      ? "GitHub repositories are temporarily hidden because their visibility could not be verified."
      : null;

  function retry() {
    setGithubState({
      username: "",
      repositories: [],
      error: null,
      completed: false,
    });

    setRetryCount((previous) => previous + 1);

    return refresh();
  }

  return {
    projects,

    loading,

    githubLoading,

    error: cmsError,

    githubError,

    visibilityError,

    githubUsername: username,

    githubProfileUrl:
      personalInfo?.github ?? null,

    refresh: retry,

    totalProjects: projects.length,

    featuredProjects: projects.filter(
      (project) => project.featured
    ).length,
  };
}
