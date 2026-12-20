
import {
    useState,
    useEffect,
    useLayoutEffect,
    useCallback,
    useRef,
} from "react";

import { useAuth } from "./useAuth";

import {
    normalizeCMSError,
    getCMSErrorDetails,
    isCMSCancelledError,
    isCMSAuthError,
} from "../utils/cmsErrors";


// ============================================================
// REUSABLE CMS RESOURCE HOOK
// ============================================================

export function useCMSResource(
    fetcher,
    {
        enabled = true,
        resourceKey = "default",
        initialData = null,
    } = {}
) {

    const {
        user,
        canAccessAdmin,
    } = useAuth();

    const userId = user?.id ?? null;

    const allowed = Boolean(
        enabled &&
        canAccessAdmin &&
        userId
    );

    const [state, setState] = useState({
        data: initialData,
        loading: true,
        refreshing: false,
        error: null,
        fetchedAt: null,
        owner: null,
        resourceKey: null,
    });

    const mountedRef = useRef(false);

    const requestIdRef = useRef(0);

    const controllerRef = useRef(null);

    const fetcherRef = useRef(fetcher);

    const initialDataRef = useRef(initialData);

    const accessRef = useRef({
        allowed,
        userId,
        resourceKey,
    });

    const hasLoadedRef = useRef(false);


    // ========================================================
    // SYNCHRONIZE CURRENT VALUES
    // ========================================================

    useLayoutEffect(() => {

        fetcherRef.current = fetcher;

    }, [fetcher]);


    useLayoutEffect(() => {

        initialDataRef.current = initialData;

    }, [initialData]);


    useLayoutEffect(() => {

        accessRef.current = {
            allowed,
            userId,
            resourceKey,
        };

    }, [allowed, userId, resourceKey]);


    // ========================================================
    // REQUEST INVALIDATION
    // ========================================================

    const invalidateRequest = useCallback(() => {

        requestIdRef.current += 1;

        controllerRef.current?.abort();

        controllerRef.current = null;

    }, []);


    // ========================================================
    // RESET PRIVATE RESOURCE STATE
    // ========================================================

    const clear = useCallback(() => {

        invalidateRequest();

        hasLoadedRef.current = false;

        if (!mountedRef.current) {
            return;
        }

        const access = accessRef.current;

        setState({
            data: initialDataRef.current,
            loading: false,
            refreshing: false,
            error: null,
            fetchedAt: null,

            owner: access.allowed
                ? access.userId
                : null,

            resourceKey: access.allowed
                ? access.resourceKey
                : null,
        });

    }, [invalidateRequest]);


    // ========================================================
    // FETCH RESOURCE
    // ========================================================

    const refresh = useCallback(async () => {

        const access = accessRef.current;

        if (!mountedRef.current || !access.allowed) {

            return {
                ok: false,
                cancelled: true,
            };
        }

        invalidateRequest();

        const requestId = requestIdRef.current;

        const controller = new AbortController();

        controllerRef.current = controller;

        const isCurrentRequest = () => {

            const currentAccess = accessRef.current;

            return (

                mountedRef.current &&

                !controller.signal.aborted &&

                requestId === requestIdRef.current &&

                currentAccess.allowed &&

                currentAccess.userId === access.userId &&

                currentAccess.resourceKey ===
                    access.resourceKey
            );
        };

        const hasLoaded = hasLoadedRef.current;

        setState((previous) => {

            const sameResource =

                previous.owner === access.userId &&

                previous.resourceKey ===
                    access.resourceKey;

            return {
                ...previous,

                data: sameResource
                    ? previous.data
                    : initialDataRef.current,

                fetchedAt: sameResource
                    ? previous.fetchedAt
                    : null,

                loading: !sameResource || !hasLoaded,

                refreshing: sameResource && hasLoaded,

                error: null,

                owner: access.userId,

                resourceKey: access.resourceKey,
            };
        });

        try {

            const result = await fetcherRef.current({
                signal: controller.signal,
            });

            if (!isCurrentRequest()) {

                return {
                    ok: false,
                    cancelled: true,
                };
            }

            hasLoadedRef.current = true;

            setState({
                data: result,
                loading: false,
                refreshing: false,
                error: null,
                fetchedAt: new Date().toISOString(),
                owner: access.userId,
                resourceKey: access.resourceKey,
            });

            return {
                ok: true,
                data: result,
            };

        } catch (error) {

            if (!isCurrentRequest()) {

                return {
                    ok: false,
                    cancelled: true,
                };
            }

            const normalized = normalizeCMSError(
                error,
                { operation: "read" }
            );

            if (isCMSCancelledError(normalized)) {

                setState((previous) => ({
                    ...previous,
                    loading: false,
                    refreshing: false,
                }));

                return {
                    ok: false,
                    cancelled: true,
                };
            }

            const details = getCMSErrorDetails(
                normalized
            );

            const authFailure =
                isCMSAuthError(normalized);

            if (authFailure) {
                hasLoadedRef.current = false;
            }

            setState((previous) => ({

                ...previous,

                data: authFailure
                    ? initialDataRef.current
                    : previous.data,

                fetchedAt: authFailure
                    ? null
                    : previous.fetchedAt,

                loading: false,

                refreshing: false,

                error: details,
            }));

            return {
                ok: false,
                error: details,
            };

        } finally {

            if (controllerRef.current === controller) {
                controllerRef.current = null;
            }
        }

    }, [invalidateRequest]);


    // ========================================================
    // COMPONENT LIFECYCLE
    // ========================================================

    useLayoutEffect(() => {

        mountedRef.current = true;

        return () => {

            mountedRef.current = false;

            invalidateRequest();
        };

    }, [invalidateRequest]);


    // ========================================================
    // AUTHENTICATION AND RESOURCE CHANGES
    // ========================================================

    useEffect(() => {

        clear();

        if (allowed) {
            void refresh();
        }

        return invalidateRequest;

    }, [
        allowed,
        userId,
        resourceKey,
        clear,
        refresh,
        invalidateRequest,
    ]);


    // ========================================================
    // SAFE RETURN VALUE
    // ========================================================

    const canExposeData = Boolean(

        allowed &&

        state.owner === userId &&

        state.resourceKey === resourceKey
    );

    return {

        data: canExposeData
            ? state.data
            : initialData,

        loading: allowed
            ? !canExposeData || state.loading
            : false,

        refreshing: canExposeData
            ? state.refreshing
            : false,

        error: canExposeData
            ? state.error
            : null,

        fetchedAt: canExposeData
            ? state.fetchedAt
            : null,

        refresh,

        clear,

        enabled: allowed,
    };
}


export default useCMSResource;
