import { useLayoutEffect } from "react";

const activeGuards = new Map();

export function useUnsavedChanges(dirty, submitting = false) {
    useLayoutEffect(() => {
        if (!dirty && !submitting) return;

        const key = Symbol("unsaved-changes");

        activeGuards.set(key, {
            dirty,
            submitting,
        });

        function handleBeforeUnload(event) {
            event.preventDefault();
            event.returnValue = "";
        }

        window.addEventListener(
            "beforeunload",
            handleBeforeUnload
        );

        return () => {
            activeGuards.delete(key);

            window.removeEventListener(
                "beforeunload",
                handleBeforeUnload
            );
        };
    }, [dirty, submitting]);
}

export function confirmAdminNavigation() {
    const guards = [...activeGuards.values()];

    if (guards.some((guard) => guard.submitting)) {
        window.alert(
            "An operation is in progress. Please wait until it finishes."
        );

        return false;
    }

    if (guards.some((guard) => guard.dirty)) {
        return window.confirm(
            "You have unsaved changes. Leave this page and discard them?"
        );
    }

    return true;
}

export function guardAdminLink(event) {
    if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
    ) {
        return true;
    }

    const destination = new URL(
        event.currentTarget.href,
        window.location.href
    );

    if (destination.href === window.location.href) {
        return true;
    }

    if (!confirmAdminNavigation()) {
        event.preventDefault();
        return false;
    }

    return true;
}
