
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  test: {
    environment: "jsdom",

    setupFiles: ["./src/test/setup.js"],

    include: ["src/**/*.test.{js,jsx}"],

    clearMocks: true,

    restoreMocks: true,

    coverage: {
      provider: "v8",

      reporter: ["text", "html"],

      include: [
        // Shared utilities
        "src/utils/cms*.js",

        // CMS hooks
        "src/hooks/useCMSResource.js",
        "src/hooks/useUnsavedChanges.js",

        // CMS services
        "src/services/cms/*.js",

        // Route protection
        "src/routes/*.jsx",

        // Public data services
        "src/services/public/*.js",

        // Public context and providers
        "src/context/PublicPortfolioContext.js",
        "src/context/PublicPortfolioProvider.jsx",
        "src/context/PublicSettingsContext.js",
        "src/context/PublicSettingsProvider.jsx",

        // Public hooks
        "src/hooks/usePublicPortfolio.js",
        "src/hooks/usePublicProfile.js",
        "src/hooks/usePublicProjects.js",
        "src/hooks/usePublicSettings.js",

        // Public components
        "src/components/PublicSectionState.jsx",
        "src/sections/Contact.jsx",

        // Phase 9 admin components
        "src/admin/pages/cms/SettingsManagement.jsx",
        "src/admin/pages/cms/MessagesManagement.jsx",

        // Public database client
        "src/lib/publicSupabaseClient.js",
      ],

      exclude: [
        "**/*.test.js",
        "**/*.test.jsx",
        "**/node_modules/**",
      ],
    },
  },
});
