
import { useMemo } from "react";
import usePublicPortfolio from "./usePublicPortfolio";
import { getSafeUrl } from "../utils/cmsValidation";

export default function usePublicProfile() {
  const {
    data,
    errors,
    loading,
    refreshing,
    error,
    refresh,
  } = usePublicPortfolio();

  const personalInfo = useMemo(() => {
    const profile = data.profile;

    if (!profile) {
      return null;
    }

    return {
      id: profile.id,
      name: profile.full_name,
      shortName: profile.short_name,
      title: profile.title,

      roles: Array.isArray(profile.roles)
        ? profile.roles.filter(
            (role) =>
              typeof role === "string" &&
              role.trim()
          )
        : [],

      tagline: profile.tagline ?? "",
      location: profile.location ?? "",
      email: profile.email ?? "",

      profileImage: getSafeUrl(
        profile.profile_image_url,
        { allowLocal: true }
      ),

      resume: getSafeUrl(
        profile.resume_url,
        { allowLocal: true }
      ),

      resumeDocument: {
        is_published: profile.is_published,
        resume_url: profile.resume_url,
        resume_storage_path: profile.resume_storage_path,
      },

      hasResume: Boolean(
        profile.resume_storage_path ||
        getSafeUrl(profile.resume_url, { allowLocal: true })
      ),

      github: getSafeUrl(profile.github_url),
      githubUsername: profile.github_username ?? "",
      linkedin: getSafeUrl(profile.linkedin_url),

      availability: profile.availability ?? "",

      about: Array.isArray(profile.about)
        ? profile.about
        : [],

      interests: Array.isArray(profile.interests)
        ? profile.interests
        : [],
    };
  }, [data.profile]);

  return {
    personalInfo,
    loading,
    refreshing,
    error: errors.profile ?? error,
    refresh,
  };
}
