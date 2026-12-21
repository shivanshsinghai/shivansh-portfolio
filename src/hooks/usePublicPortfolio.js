
import { useContext } from "react";

import PublicPortfolioContext from "../context/PublicPortfolioContext";

export default function usePublicPortfolio() {
  const context = useContext(
    PublicPortfolioContext
  );

  if (context === null) {
    throw new Error(
      "usePublicPortfolio must be used within PublicPortfolioProvider."
    );
  }

  return context;
}
