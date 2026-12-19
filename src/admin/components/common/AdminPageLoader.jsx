
import { LoaderCircle } from "lucide-react";


// ============================================
// ADMINISTRATOR PAGE LOADING STATE
// ============================================

export default function AdminPageLoader({
    pageName = "Administrator page",
}) {

    return (

        <section
            role="status"
            aria-live="polite"
            aria-busy="true"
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
                bg-cyan-500/10
            ">

                <LoaderCircle
                    size={32}
                    aria-hidden="true"
                    className="
                        text-cyan-400
                        motion-safe:animate-spin
                    "
                />

            </div>

            <h2 className="
                mt-6 text-lg font-semibold text-white
            ">

                Loading {pageName}...

            </h2>

            <p className="mt-2 text-sm text-slate-400">

                Please wait a moment.

            </p>

        </section>

    );
}
