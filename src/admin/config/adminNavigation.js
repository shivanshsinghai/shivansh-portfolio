import {
    LayoutDashboard,
    UserRound,
    Code2,
    GraduationCap,
    Award,
    FolderKanban,
    BookOpen,
    Mail,
    Settings,
} from "lucide-react";


// ============================================
// ADMINISTRATOR NAVIGATION CONFIGURATION
// ============================================

const modules = [
    {
        id: "dashboard",
        name: "Dashboard",
        route: "dashboard",
        icon: LayoutDashboard,
        enabled: true,
    },
    {
        id: "profile",
        name: "Profile",
        route: "profile",
        icon: UserRound,
        enabled: true,
        quickAction: {
            title: "Manage Profile",
            description: "Update personal information",
        },
    },
    {
        id: "skills",
        name: "Skills",
        route: "skills",
        icon: Code2,
        enabled: true,
        quickAction: {
            title: "Manage Skills",
            description: "Organize skills and categories",
        },
    },
    {
        id: "education",
        name: "Education",
        route: "education",
        icon: GraduationCap,
        enabled: true,
        quickAction: {
            title: "Manage Education",
            description: "Update education and training",
        },
    },
    {
        id: "certifications",
        name: "Certifications",
        route: "certifications",
        icon: Award,
        enabled: true,
        quickAction: {
            title: "Manage Certifications",
            description: "Maintain professional credentials",
        },
    },
    {
        id: "projects",
        name: "Projects",
        route: "projects",
        icon: FolderKanban,
        enabled: true,
        quickAction: {
            title: "Manage Projects",
            description: "Create and update projects",
        },
    },
    {
        id: "publications",
        name: "Publications",
        route: "publications",
        icon: BookOpen,
        enabled: true,
        quickAction: {
            title: "Manage Publications",
            description: "Manage books and publications",
        },
    },
    {
        id: "messages",
        name: "Messages",
        route: "messages",
        icon: Mail,
        enabled: true,
        quickAction: { title: "Manage Messages", description: "Review visitor messages" },
    },
    {
        id: "settings",
        name: "Settings",
        route: "settings",
        icon: Settings,
        enabled: true,
        quickAction: { title: "Manage Settings", description: "Configure portfolio preferences" },
    },
];


// ============================================
// CENTRALIZED NAVIGATION ITEMS
// ============================================

export const ADMIN_NAVIGATION = Object.freeze(
    modules.map((module) =>
        Object.freeze({
            ...module,
            path: `/admin/${module.route}`,
            quickAction: module.quickAction
                ? Object.freeze({ ...module.quickAction })
                : null,
        })
    )
);


// ============================================
// DASHBOARD QUICK ACTIONS
// ============================================

export const ADMIN_QUICK_ACTIONS = Object.freeze(
    ADMIN_NAVIGATION
        .filter((item) => item.quickAction)
        .map((item) =>
            Object.freeze({
                id: item.id,
                title: item.quickAction.title,
                description: item.quickAction.description,
                icon: item.icon,
                path: item.path,
                enabled: item.enabled,
            })
        )
);


// ============================================
// ENABLED ADMINISTRATOR MODULES
// ============================================

export const ENABLED_ADMIN_MODULES = Object.freeze(
    ADMIN_NAVIGATION.filter((item) => item.enabled)
);


// ============================================
// DEFAULT ADMINISTRATOR ROUTE
// ============================================

export const DEFAULT_ADMIN_PATH = "/admin/dashboard";


// ============================================
// FIND MODULE BY ID
// ============================================

export function getAdminModuleById(id) {
    return ADMIN_NAVIGATION.find(
        (item) => item.id === id
    ) ?? null;
}


// ============================================
// FIND MODULE BY PATH
// ============================================

export function getAdminModuleByPath(pathname) {
    if (typeof pathname !== "string") {
        return null;
    }

    const normalizedPath =
        pathname.replace(/\/+$/, "").toLowerCase();

    return ADMIN_NAVIGATION.find(
        (item) =>
            normalizedPath === item.path ||
            normalizedPath.startsWith(`${item.path}/`)
    ) ?? null;
}


// ============================================
// CHECK MODULE AVAILABILITY
// ============================================

export function isAdminModuleEnabled(id) {
    return getAdminModuleById(id)?.enabled === true;
}
