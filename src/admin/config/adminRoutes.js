import { lazy } from "react";

import { ADMIN_NAVIGATION } from "./adminNavigation";


// ============================================
// ADMINISTRATOR PAGE REGISTRY
// ============================================

const pageLoaders = Object.freeze({
    dashboard: () => import("../pages/AdminDashboard.jsx"),
    profile: () => import("../pages/cms/ProfileManagement.jsx"),
    skills: () => import("../pages/cms/SkillsManagement.jsx"),
    education: () => import("../pages/cms/EducationManagement.jsx"),
    certifications: () => import("../pages/cms/CertificationsManagement.jsx"),
    projects: () => import("../pages/cms/ProjectsManagement.jsx"),
    publications: () => import("../pages/cms/PublicationsManagement.jsx"),
    messages: () => import("../pages/cms/MessagesManagement.jsx"),
    settings: () => import("../pages/cms/SettingsManagement.jsx"),
});


// ============================================
// VALIDATE ROUTE CONFIGURATION
// ============================================

const enabledModules = ADMIN_NAVIGATION.filter(
    (module) => module.enabled
);

const registeredPaths = new Set();

for (const module of enabledModules) {

    if (registeredPaths.has(module.route)) {
        throw new Error(
            `Duplicate administrator route: ${module.route}`
        );
    }

    if (typeof pageLoaders[module.id] !== "function") {
        throw new Error(
            `Missing page registration for module: ${module.id}`
        );
    }

    registeredPaths.add(module.route);
}


// ============================================
// PROTECTED ADMINISTRATOR ROUTES
// ============================================

export const ADMIN_ROUTES = Object.freeze(
    enabledModules.map((module) =>
        Object.freeze({
            id: module.id,
            name: module.name,
            route: module.route,
            path: module.path,
            Component: lazy(pageLoaders[module.id]),
        })
    )
);
