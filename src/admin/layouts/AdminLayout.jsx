
import { useState } from "react";

import {
  Link,
  NavLink,
  Outlet,
} from "react-router-dom";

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
  Lock,
  ExternalLink,
  ShieldCheck,
  Menu,
  X,
  LogOut,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

import LogoutDialog from "../components/LogoutDialog";

// ======================================================
// PORTFOLIO 2.0 - ADMINISTRATOR LAYOUT
// ======================================================

const navigationItems = [
  {
    name: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
    enabled: true,
  },
  {
    name: "Profile",
    path: "/admin/profile",
    icon: UserRound,
    enabled: false,
  },
  {
    name: "Skills",
    path: "/admin/skills",
    icon: Code2,
    enabled: false,
  },
  {
    name: "Education",
    path: "/admin/education",
    icon: GraduationCap,
    enabled: false,
  },
  {
    name: "Certifications",
    path: "/admin/certifications",
    icon: Award,
    enabled: false,
  },
  {
    name: "Projects",
    path: "/admin/projects",
    icon: FolderKanban,
    enabled: false,
  },
  {
    name: "Publications",
    path: "/admin/publications",
    icon: BookOpen,
    enabled: false,
  },
  {
    name: "Messages",
    path: "/admin/messages",
    icon: Mail,
    enabled: false,
  },
  {
    name: "Settings",
    path: "/admin/settings",
    icon: Settings,
    enabled: false,
  },
];

// ======================================================
// ADMINISTRATOR LAYOUT COMPONENT
// ======================================================

export default function AdminLayout() {
  const {
    user,
    signOut,
    isSigningOut,
    logoutPending,
    logoutError,
  } = useAuth();

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const [logoutDialogOpen, setLogoutDialogOpen] =
    useState(false);

  const logoutBusy = isSigningOut || logoutPending;

  // ====================================================
  // 1. OPEN LOGOUT CONFIRMATION
  // ====================================================

  function openLogoutDialog() {
    if (logoutBusy) return;

    setLogoutDialogOpen(true);
  }

  // ====================================================
  // 2. CLOSE LOGOUT CONFIRMATION
  // ====================================================

  function closeLogoutDialog() {
    if (logoutBusy) return;

    setLogoutDialogOpen(false);
  }

  // ====================================================
  // 3. CONFIRM LOGOUT
  // ====================================================

  async function handleLogout(scope = "local") {
    if (logoutBusy) {
      throw new Error(
        "A logout operation is already running."
      );
    }

    if (!["local", "global"].includes(scope)) {
      throw new Error("Invalid logout scope.");
    }

    // Authentication provider manages:
    // - Operation locking
    // - Persistent logout intent
    // - Session termination
    // - Logout failure state
    // - Session verification

    await signOut(scope);

    // ProtectedRoute handles navigation.
    // LogoutPendingScreen handles incomplete logout.
  }

  // ====================================================
  // 4. ADMINISTRATOR INITIALS
  // ====================================================

  const initials = "SS";

  // ====================================================
  // 5. ADMINISTRATOR INTERFACE
  // ====================================================

  return (
    <div className="min-h-screen bg-[#050810] text-slate-100">

      {/* MOBILE SIDEBAR OVERLAY */}

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="
            fixed inset-0 z-40
            bg-black/60 lg:hidden
          "
        />
      )}

      {/* SIDEBAR */}

      <aside
        id="admin-sidebar"
        className={`
          fixed inset-y-0 left-0 z-50
          w-64 flex flex-col
          border-r border-slate-800
          bg-[#080D18]
          transition-transform duration-300
          motion-reduce:transition-none
          lg:translate-x-0
          ${
            sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full invisible lg:visible"
          }
        `}
      >

        {/* BRAND */}

        <div className="p-6 border-b border-slate-800">

          <div className="flex items-center gap-3">

            <div
              className="
                h-11 w-11 rounded-xl
                flex items-center justify-center
                border border-cyan-400/30
                bg-cyan-400/5
              "
            >
              <span
                className="
                  text-xl font-bold
                  bg-gradient-to-br
                  from-cyan-400 to-violet-500
                  bg-clip-text text-transparent
                "
              >
                SS
              </span>
            </div>

            <div className="flex-1">

              <h2 className="font-bold text-white">
                Portfolio CMS
              </h2>

              <p
                className="
                  text-[10px] font-mono
                  tracking-wider text-slate-500
                "
              >
                ADMIN WORKSPACE
              </p>

            </div>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden text-slate-400"
            >
              <X size={20} aria-hidden="true" />
            </button>

          </div>

        </div>

        {/* NAVIGATION */}

        <nav
          aria-label="Administrator navigation"
          className="
            flex-1 overflow-y-auto
            px-4 py-6
          "
        >

          <p
            className="
              px-3 mb-4 text-[10px]
              font-mono tracking-[0.2em]
              text-slate-500
            "
          >
            WORKSPACE
          </p>

          <div className="space-y-1.5">

            {navigationItems.map((item) => {
              const Icon = item.icon;

              if (!item.enabled) {
                return (
                  <div
                    key={item.name}
                    aria-disabled="true"
                    title="Available in a future phase"
                    className="
                      flex items-center gap-3
                      px-3 py-3 rounded-xl
                      text-sm text-slate-600
                      cursor-not-allowed
                    "
                  >

                    <Icon size={18} aria-hidden="true" />

                    <span className="flex-1">
                      {item.name}
                    </span>

                    <Lock size={12} aria-hidden="true" />

                  </div>
                );
              }

              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => `
                    flex items-center gap-3
                    px-3 py-3 rounded-xl
                    text-sm font-medium
                    transition-colors
                    ${
                      isActive
                        ? "bg-cyan-400/10 text-cyan-400 border border-cyan-400/15"
                        : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                    }
                  `}
                >

                  <Icon size={18} aria-hidden="true" />

                  {item.name}

                </NavLink>
              );
            })}

          </div>

        </nav>

        {/* SIDEBAR FOOTER */}

        <div className="p-4 border-t border-slate-800">

          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="
              flex items-center gap-3
              rounded-xl px-3 py-3
              text-sm text-slate-400
              hover:bg-slate-800/50
              hover:text-cyan-400
              transition-colors
            "
          >

            <ExternalLink
              size={17}
              aria-hidden="true"
            />

            View public portfolio

          </Link>

          <div
            className="
              mt-3 flex items-center gap-3
              rounded-xl border border-slate-800
              bg-[#0D1424] p-3
            "
          >

            <div
              className="
                h-9 w-9 shrink-0 rounded-lg
                flex items-center justify-center
                bg-violet-500/10 text-violet-400
                text-sm font-semibold
              "
            >
              {initials}
            </div>

            <div className="min-w-0 flex-1">

              <p className="text-sm font-medium">
                Shivansh Singh
              </p>

              <p className="truncate text-xs text-slate-500">
                Administrator
              </p>

            </div>

            <ShieldCheck
              size={17}
              aria-hidden="true"
              className="shrink-0 text-cyan-400"
            />

          </div>

        </div>

      </aside>

      {/* MAIN WORKSPACE */}

      <div className="min-h-screen lg:ml-64">

        {/* TOP HEADER */}

        <header
          className="
            sticky top-0 z-30
            flex items-center justify-between
            gap-4 px-4 py-4 sm:px-8
            border-b border-slate-800
            bg-[#050810]/95 backdrop-blur-xl
          "
        >

          <div className="flex items-center gap-3 min-w-0">

            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              aria-expanded={sidebarOpen}
              aria-controls="admin-sidebar"
              className="
                lg:hidden p-2 rounded-lg
                text-slate-400 hover:bg-slate-800
              "
            >
              <Menu size={22} aria-hidden="true" />
            </button>

            <div className="min-w-0">

              <p className="text-sm font-semibold">
                Administrator Portal
              </p>

              <p
                className="
                  hidden sm:block truncate
                  text-xs text-slate-500
                "
              >
                {user?.email || "Administrator"}
              </p>

            </div>

          </div>

          {/* LOGOUT BUTTON */}

          <button
            type="button"
            onClick={openLogoutDialog}
            disabled={logoutBusy}
            aria-haspopup="dialog"
            aria-expanded={logoutDialogOpen}
            className="
              flex shrink-0 items-center gap-2
              rounded-xl px-4 py-2.5
              border border-red-500/20
              bg-red-500/5
              text-sm text-red-400
              hover:bg-red-500/10
              transition-colors
              focus-visible:outline-2
              focus-visible:outline-red-400
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >

            {logoutBusy ? (
              <LoaderCircle
                size={17}
                aria-hidden="true"
                className="
                  animate-spin
                  motion-reduce:animate-none
                "
              />
            ) : (
              <LogOut
                size={17}
                aria-hidden="true"
              />
            )}

            {logoutBusy ? "Signing out..." : "Logout"}

          </button>

        </header>

        {/* NESTED ADMINISTRATOR PAGES */}

        <main className="p-4 sm:p-8">

          <Outlet />

        </main>

      </div>

      {/* LOGOUT CONFIRMATION DIALOG */}

      <LogoutDialog
        open={logoutDialogOpen}
        onClose={closeLogoutDialog}
        onConfirm={handleLogout}
        isSigningOut={logoutBusy}
        error={logoutError}
      />

    </div>
  );
}
