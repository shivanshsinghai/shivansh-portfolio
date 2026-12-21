
import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";

import PublicPortfolioContext from "./PublicPortfolioContext";

import {
  getPublicPortfolio,
} from "../services/public/portfolioService";

const EMPTY_DATA = Object.freeze({
  profile: null,
  skills: null,
  education: null,
  training: null,
  certifications: null,
  projects: null,
  publications: null,
  hiddenGithubRepoIds: null,
});

const INITIAL_STATE = {
  data: EMPTY_DATA,
  errors: {},
  status: "loading",
  loading: true,
  refreshing: false,
  fetchedAt: null,
  successfulRequests: 0,
  failedRequests: 0,
  totalRequests: 8,
  error: null,
};

export default function PublicPortfolioProvider({
  children,
}) {
  const [state, setState] = useState(INITIAL_STATE);

  const mountedRef = useRef(false);
  const controllerRef = useRef(null);
  const requestIdRef = useRef(0);

  const refresh = useCallback(async () => {
    if (!mountedRef.current) {
      return;
    }

    controllerRef.current?.abort();

    const controller = new AbortController();

    controllerRef.current = controller;

    const requestId = ++requestIdRef.current;

    const isCurrentRequest = () =>
      mountedRef.current &&
      !controller.signal.aborted &&
      requestId === requestIdRef.current;

    setState((previous) => ({
      ...INITIAL_STATE,
      refreshing: previous.fetchedAt !== null,
    }));

    try {
      const result = await getPublicPortfolio({
        signal: controller.signal,
      });

      if (!isCurrentRequest()) {
        return;
      }

      setState({
        data: result.data,
        errors: result.errors,
        status: result.status,
        loading: false,
        refreshing: false,
        fetchedAt: result.fetchedAt,
        successfulRequests:
          result.successfulRequests,
        failedRequests: result.failedRequests,
        totalRequests: result.totalRequests,
        error: null,
      });

      return result;
    } catch {
      if (!isCurrentRequest()) {
        return;
      }

      setState({
        ...INITIAL_STATE,
        status: "error",
        loading: false,
        refreshing: false,
        failedRequests: 8,
        error:
          "Unable to load portfolio content. Please try again.",
      });

      return null;
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

  const initialLoadTimer = setTimeout(() => {
  void refresh();
}, 0);

return () => {
  clearTimeout(initialLoadTimer);
  mountedRef.current = false;

      requestIdRef.current += 1;

      controllerRef.current?.abort();
      controllerRef.current = null;
    };
  }, [refresh]);

  const value = useMemo(
    () => ({
      ...state,
      refresh,

      isSuccess: state.status === "success",
      isPartial: state.status === "partial",
      isError: state.status === "error",
    }),
    [state, refresh]
  );

  return (
    <PublicPortfolioContext.Provider value={value}>
      {children}
    </PublicPortfolioContext.Provider>
  );
}
