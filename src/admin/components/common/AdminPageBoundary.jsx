
import { Component } from "react";
import {
    AlertTriangle,
    RefreshCw,
    LayoutDashboard,
} from "lucide-react";

import { Link } from "react-router-dom";

import {
    DEFAULT_ADMIN_PATH,
} from "../../config/adminNavigation";


// ============================================
// ADMINISTRATOR PAGE ERROR BOUNDARY
// ============================================

export default class AdminPageBoundary extends Component {

    constructor(props) {
        super(props);

        this.state = {
            hasError: false,
        };
    }


    static getDerivedStateFromError() {

        return {
            hasError: true,
        };
    }


    render() {

        if (!this.state.hasError) {
            return this.props.children;
        }

        return (

            <section
                role="alert"
                className="
                    flex min-h-[400px] flex-col
                    items-center justify-center
                    rounded-2xl border border-slate-800
                    bg-[#0D1424] p-8 text-center
                "
            >

                <div className="
                    flex h-16 w-16 items-center
                    justify-center rounded-2xl
                    bg-red-500/10 text-red-400
                ">

                    <AlertTriangle
                        size={30}
                        aria-hidden="true"
                    />

                </div>

                <h2 className="
                    mt-6 text-xl font-semibold text-white
                ">

                    Unable to load this page

                </h2>

                <p className="
                    mt-3 max-w-md text-sm
                    leading-relaxed text-slate-400
                ">

                    An unexpected error occurred while loading
                    this administrator page. Reload the page
                    or return to the dashboard.

                </p>

                <div className="
                    mt-6 flex flex-wrap
                    justify-center gap-3
                ">

                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="
                            inline-flex items-center gap-2
                            rounded-xl border border-cyan-500/30
                            bg-cyan-500/10 px-4 py-2.5
                            text-sm font-medium text-cyan-400
                            transition-colors
                            hover:bg-cyan-500/20
                            focus-visible:outline-2
                            focus-visible:outline-cyan-400
                        "
                    >

                        <RefreshCw
                            size={17}
                            aria-hidden="true"
                        />

                        Reload Page

                    </button>

                    {this.props.moduleId !== "dashboard" && (

                        <Link
                            to={DEFAULT_ADMIN_PATH}
                            className="
                                inline-flex items-center gap-2
                                rounded-xl border border-slate-700
                                px-4 py-2.5 text-sm
                                font-medium text-slate-300
                                transition-colors
                                hover:bg-slate-800
                                focus-visible:outline-2
                                focus-visible:outline-cyan-400
                            "
                        >

                            <LayoutDashboard
                                size={17}
                                aria-hidden="true"
                            />

                            Return to Dashboard

                        </Link>

                    )}

                </div>

            </section>

        );
    }
}
