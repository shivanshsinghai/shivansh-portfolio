import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import PublicPortfolio from "../PublicPortfolio";

export default function PublicPortfolioRoute() {

    const { hash } = useLocation();

    useEffect(() => {

        if (!hash || hash.length <= 1) {

            window.scrollTo(0, 0);

            return;
        }

        const timer = setTimeout(() => {

            const element =
                document.getElementById(hash.slice(1));

            element?.scrollIntoView({
                behavior: "auto",
            });

        }, 100);

        return () => clearTimeout(timer);

    }, [hash]);

    return <PublicPortfolio />;
}
