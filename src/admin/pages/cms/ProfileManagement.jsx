
import {
    useState,
    useEffect,
    useRef,
} from "react";

import { RefreshCw } from "lucide-react";

import { useCMSResource } from "../../../hooks/useCMSResource";

import {
    getProfile,
    updateProfile,
} from "../../../services/cms/profileService";

import { validateProfile } from "../../../utils/cmsValidation";

import {
    getCMSErrorDetails,
    CMS_ERROR_CODES,
} from "../../../utils/cmsErrors";

import ProfileForm from "../../forms/ProfileForm";

import PageHeader from "../../components/common/PageHeader";
import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import OperationFeedback from "../../components/common/OperationFeedback";


// ============================================================
// 1. PROFILE FORM MAPPING
// ============================================================

function createFormValues(profile) {

    return {
        full_name: profile.full_name ?? "",
        short_name: profile.short_name ?? "",
        title: profile.title ?? "",
        roles: (profile.roles ?? []).join("\n"),
        tagline: profile.tagline ?? "",
        location: profile.location ?? "",
        email: profile.email ?? "",
        profile_image_url: profile.profile_image_url ?? "",
        resume_url: profile.resume_url ?? "",
        github_url: profile.github_url ?? "",
        github_username: profile.github_username ?? "",
        linkedin_url: profile.linkedin_url ?? "",
        availability: profile.availability ?? "",
        about: (profile.about ?? []).join("\n\n"),
        interests: (profile.interests ?? []).join("\n"),
        is_published: profile.is_published === true,
    };
}


function getChangedFields(values, baseline) {

    return Object.fromEntries(
        Object.entries(values).filter(
            ([key, value]) => value !== baseline[key]
        )
    );
}


function isAccessError(error) {

    return [
        CMS_ERROR_CODES.SESSION_EXPIRED,
        CMS_ERROR_CODES.PERMISSION_DENIED,
        CMS_ERROR_CODES.MFA_REQUIRED,
    ].includes(error?.code);
}


// ============================================================
// 2. PROFILE EDITOR
// ============================================================

function ProfileEditor({
    profile,
    onRefresh,
    refreshing,
    readError,
}) {

    const [baseline, setBaseline] = useState(
        () => createFormValues(profile)
    );

    const [values, setValues] = useState(
        () => createFormValues(profile)
    );

    const [version, setVersion] = useState(
        profile.updated_at
    );

    const [fieldErrors, setFieldErrors] = useState({});

    const [feedback, setFeedback] = useState(null);

    const [submitting, setSubmitting] = useState(false);

    const [reloading, setReloading] = useState(false);

    const [requiresRefresh, setRequiresRefresh] =
        useState(false);

    const [accessBlocked, setAccessBlocked] =
        useState(false);

    const [confirmation, setConfirmation] =
        useState(null);

    const operationLock = useRef(false);

    const mountedRef = useRef(false);

    const dirty =
        Object.keys(
            getChangedFields(values, baseline)
        ).length > 0;

    const busy = submitting || reloading || refreshing;


    // ========================================================
    // 3. COMPONENT LIFECYCLE
    // ========================================================

    useEffect(() => {

        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };

    }, []);


    // ========================================================
    // 4. UNSAVED CHANGES WARNING
    // ========================================================

    useEffect(() => {

        if (!dirty && !submitting) return;

        function handleBeforeUnload(event) {

            event.preventDefault();

            event.returnValue = "";
        }

        window.addEventListener(
            "beforeunload",
            handleBeforeUnload
        );

        return () => {

            window.removeEventListener(
                "beforeunload",
                handleBeforeUnload
            );
        };

    }, [dirty, submitting]);


    // ========================================================
    // 5. FIELD CHANGE HANDLER
    // ========================================================

    function handleChange(value, name) {

        if (
            operationLock.current ||
            busy ||
            requiresRefresh ||
            accessBlocked
        ) {
            return;
        }

        setValues((previous) => ({
            ...previous,
            [name]: value,
        }));

        setFieldErrors((previous) => {

            const next = { ...previous };

            delete next[name];
            delete next._form;

            return next;
        });

        setFeedback(null);
    }


    // ========================================================
    // 6. APPLY CONFIRMED DATABASE RECORD
    // ========================================================

    function applyProfile(record) {

        const nextValues = createFormValues(record);

        setBaseline(nextValues);
        setValues(nextValues);
        setVersion(record.updated_at);

        setFieldErrors({});
        setRequiresRefresh(false);
        setAccessBlocked(false);
    }


    // ========================================================
    // 7. SAVE PROFILE
    // ========================================================

    async function handleSubmit(event) {

        event.preventDefault();

        if (
            operationLock.current ||
            busy ||
            !dirty ||
            requiresRefresh ||
            accessBlocked
        ) {
            return;
        }

        operationLock.current = true;

        setSubmitting(true);
        setFieldErrors({});
        setFeedback(null);

        try {

            // Validate the complete form first.

            validateProfile(values);

            // Send only fields that were changed.

            const changedFields =
                getChangedFields(values, baseline);

            const payload =
                validateProfile(changedFields);

            const updatedProfile =
                await updateProfile(payload, {
                    expectedUpdatedAt: version,
                });

            if (!mountedRef.current) return;

            applyProfile(updatedProfile);

            setFeedback({
                type: "success",
                title: "Profile updated",
                message: "Your profile changes were saved successfully.",
            });

        } catch (error) {

            if (!mountedRef.current) return;

            const details = getCMSErrorDetails(
                error,
                { operation: "update" }
            );

            setFieldErrors(details.fieldErrors ?? {});

            if (
                details.outcomeUncertain ||
                details.mutationCommitted ||
                details.code === CMS_ERROR_CODES.CONFLICT ||
                details.code === CMS_ERROR_CODES.NOT_FOUND
            ) {

                setRequiresRefresh(true);
            }

            if (isAccessError(details)) {

                setAccessBlocked(true);
            }

            setFeedback({
                type:
                    details.outcomeUncertain ||
                    details.mutationCommitted
                        ? "warning"
                        : "error",

                title: details.mutationCommitted
                    ? "Update confirmed — refresh required"
                    : "Unable to complete profile update",

                message: details.message,
            });

        } finally {

            operationLock.current = false;

            if (mountedRef.current) {

                setSubmitting(false);
            }
        }
    }


    // ========================================================
    // 8. RESET UNSAVED CHANGES
    // ========================================================

    function handleReset() {

        if (
            operationLock.current ||
            busy ||
            requiresRefresh ||
            accessBlocked ||
            !dirty
        ) {
            return;
        }

        setConfirmation("reset");
    }


    // ========================================================
    // 9. REFRESH PROFILE
    // ========================================================

    async function reloadProfile() {

        if (operationLock.current) return;

        operationLock.current = true;

        setReloading(true);

        setFeedback(null);

        try {

            const result = await onRefresh();

            if (!mountedRef.current) return;

            if (result.ok) {

                applyProfile(result.data);

                setFeedback({
                    type: "success",
                    title: "Profile refreshed",
                    message: "The latest profile information has been loaded.",
                });

            } else {

                if (isAccessError(result.error)) {

                    setAccessBlocked(true);
                }

                setFeedback({
                    type: "error",
                    title: "Refresh unsuccessful",
                    message:
                        result.error?.message ??
                        "The refresh could not be completed.",
                });
            }

        } finally {

            operationLock.current = false;

            if (mountedRef.current) {

                setReloading(false);
            }
        }
    }


    function handleRefresh() {

        if (operationLock.current || busy) return;

        if (dirty || requiresRefresh) {

            setConfirmation("refresh");

        } else {

            void reloadProfile();
        }
    }


    // ========================================================
    // 10. CONFIRMATION HANDLER
    // ========================================================

    async function handleConfirmation() {

        const action = confirmation;

        setConfirmation(null);

        if (action === "reset") {

            setValues({ ...baseline });
            setFieldErrors({});
            setFeedback(null);

        } else if (action === "refresh") {

            await reloadProfile();
        }
    }


    // ========================================================
    // 11. PROFILE MANAGEMENT INTERFACE
    // ========================================================

    return (

        <div className="space-y-6">

            <PageHeader
                title="Profile Management"
                description="Manage your personal and professional information."
                actionLabel={
                    reloading || refreshing
                        ? "Refreshing..."
                        : "Refresh profile"
                }
                actionIcon={RefreshCw}
                actionDisabled={busy}
                onAction={handleRefresh}
            />

            <OperationFeedback
                type="info"
                title="CMS profile"
                message="Changes are saved to Supabase. The public portfolio still uses static data until dynamic integration is completed."
            />

            {feedback && (

                <OperationFeedback
                    {...feedback}
                    onDismiss={() => setFeedback(null)}
                />

            )}

            {readError && (

                <OperationFeedback
                    type="warning"
                    title="Unable to refresh profile"
                    message={readError.message}
                />

            )}

            {requiresRefresh && (

                <OperationFeedback
                    type="warning"
                    title="Database verification required"
                    message="Refresh the profile and verify the latest saved information before attempting another update."
                />

            )}

            {accessBlocked ? (

                <ErrorState
                    title="Profile access unavailable"
                    message="Restore administrator access and refresh the profile before continuing."
                    onRetry={handleRefresh}
                    retrying={busy}
                />

            ) : (

                <ProfileForm
                    values={values}
                    fieldErrors={fieldErrors}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    onReset={handleReset}
                    submitting={submitting}
                    disabled={
                        reloading ||
                        refreshing ||
                        requiresRefresh
                    }
                    dirty={dirty}
                />

            )}

            {confirmation && (

                <ConfirmDialog
                    open={true}
                    title={
                        confirmation === "reset"
                            ? "Reset profile changes?"
                            : "Refresh profile?"
                    }
                    message={
                        confirmation === "reset"
                            ? "Your unsaved changes will be discarded."
                            : "Refreshing will replace your current form with the latest database information. Unsaved changes will be discarded if the refresh succeeds."
                    }
                    confirmLabel={
                        confirmation === "reset"
                            ? "Reset changes"
                            : "Refresh profile"
                    }
                    variant="warning"
                    onConfirm={handleConfirmation}
                    onCancel={() => setConfirmation(null)}
                />

            )}

        </div>

    );
}


// ============================================================
// 12. PROFILE RESOURCE CONTAINER
// ============================================================

export default function ProfileManagement() {

    const {
        data,
        loading,
        refreshing,
        error,
        refresh,
        enabled,
    } = useCMSResource(getProfile, {
        resourceKey: "admin-profile",
    });

    if (!enabled) return null;

    if (loading) {

        return (

            <LoadingState
                message="Loading profile information..."
            />

        );
    }

    if (!data || isAccessError(error)) {

        return (

            <div className="space-y-6">

                <PageHeader
                    title="Profile Management"
                    description="Manage your personal and professional information."
                />

                <ErrorState
                    title="Unable to load profile"
                    message={
                        error?.message ??
                        "The profile could not be retrieved."
                    }
                    onRetry={
                        isAccessError(error)
                            ? undefined
                            : refresh
                    }
                    retrying={refreshing}
                />

            </div>

        );
    }

    return (

        <ProfileEditor
            key={data.id}
            profile={data}
            onRefresh={refresh}
            refreshing={refreshing}
            readError={error}
        />

    );
}
