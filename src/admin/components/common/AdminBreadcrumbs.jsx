import { guardAdminLink } from "../../../hooks/useUnsavedChanges";


import { ChevronRight, LayoutDashboard } from "lucide-react";

import { Link, useLocation } from "react-router-dom";

import {
    DEFAULT_ADMIN_PATH,
    getAdminModuleByPath,
} from "../../config/adminNavigation";


// ============================================
// ADMINISTRATOR BREADCRUMB NAVIGATION
// ============================================

export default function AdminBreadcrumbs() {

    const { pathname } = useLocation();

    const currentModule = getAdminModuleByPath(pathname);

    const isDashboard = currentModule?.id === "dashboard";

    const currentPage = currentModule?.name ?? "Unknown Page";

    return (

        <nav
            aria-label="Breadcrumb"
            className="mb-6"
        >

            <ol className="
                flex flex-wrap items-center gap-2
                text-sm text-slate-400
            ">

                {/* DASHBOARD */}

                <li className="flex items-center gap-2">

                    {isDashboard ? (

                        <span
                            aria-current="page"
                            className="
                                inline-flex items-center gap-2
                                font-medium text-cyan-400
                            "
                        >

                            <LayoutDashboard
                                size={16}
                                aria-hidden="true"
                            />

                            Dashboard

                        </span>

                    ) : (

                        <Link
                            to={DEFAULT_ADMIN_PATH}
                            onClick={guardAdminLink}
                            className="
                                inline-flex items-center gap-2
                                transition-colors
                                hover:text-cyan-400
                                focus-visible:outline-2
                                focus-visible:outline-cyan-400
                                rounded
                            "
                        >

                            <LayoutDashboard
                                size={16}
                                aria-hidden="true"
                            />

                            Dashboard

                        </Link>

                    )}

                </li>


                {/* CURRENT MODULE */}

                {!isDashboard && (

                    <li className="flex items-center gap-2">

                        <ChevronRight
                            size={15}
                            aria-hidden="true"
                            className="text-slate-600"
                        />

                        <span
                            aria-current="page"
                            className="font-medium text-cyan-400"
                        >

                            {currentPage}

                        </span>

                    </li>

                )}

            </ol>

        </nav>

    );
}
