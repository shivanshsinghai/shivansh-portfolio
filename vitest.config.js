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
                "src/utils/cms*.js",
                "src/hooks/useCMSResource.js",
                "src/hooks/useUnsavedChanges.js",
                "src/services/cms/*.js",
                "src/routes/*.jsx",
            ],
        },
    },
});
