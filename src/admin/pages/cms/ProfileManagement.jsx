import { useUnsavedChanges } from "../../../hooks/useUnsavedChanges";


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

import { validateProfile, getSafeUrl } from "../../../utils/cmsValidation";

import {
    getCMSErrorDetails,
    CMS_ERROR_CODES,
} from "../../../utils/cmsErrors";

import ProfileForm from "../../forms/ProfileForm";
import MediaUpload from "../../components/common/MediaUpload";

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
        resume_storage_path: profile.resume_storage_path ?? "",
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
    const uploadLock = useRef(false);
    const [mediaUploading, setMediaUploading] = useState(false);

    function beginMediaUpload() {
        if (!mountedRef.current || operationLock.current || uploadLock.current || busy || confirmation || requiresRefresh || accessBlocked) return false;
        uploadLock.current = true;
        setMediaUploading(true);
        return true;
    }

    function endMediaUpload() {
        uploadLock.current = false;
        if (mountedRef.current) setMediaUploading(false);
    }

    const mountedRef = useRef(false);

    const dirty =
        Object.keys(
            getChangedFields(values, baseline)
        ).length > 0;

    const busy = mediaUploading || submitting || reloading || refreshing;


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

    useUnsavedChanges(dirty || mediaUploading, submitting);


    // ========================================================
    // 5. FIELD CHANGE HANDLER
    // ========================================================

    function handleChange(value, name) {
        if (uploadLock.current || operationLock.current) return;
        applyFieldChange(value, name);
    }

    function applyFieldChange(value, name) {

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
            uploadLock.current || operationLock.current ||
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
                    ? "Update confirmed â€” refresh required"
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
            uploadLock.current || operationLock.current ||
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

        if (uploadLock.current || operationLock.current) return;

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

        if (uploadLock.current || operationLock.current || busy) return;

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
        if (uploadLock.current || operationLock.current) return;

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
                message="Profile changes are saved to Supabase and reflected on the public portfolio after refreshing the page when the profile is published."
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

                <>
                    <div className="space-y-4 rounded-xl border border-slate-500/20 p-5">

                        <div>
                            <h2 className="text-lg font-semibold">
                                Profile Media
                            </h2>

                            <p className="mt-1 text-sm text-slate-400">
                                Upload a profile photo, then save your profile changes.
                            </p>
                        </div>

                        {getSafeUrl(values.profile_image_url, { allowLocal: true }) && (
                            <img
                                src={getSafeUrl(values.profile_image_url, { allowLocal: true })}
                                alt="Current profile photo"
                                className="h-24 w-24 rounded-xl object-cover"
                            />
                        )}

                        <MediaUpload
                            onUploadStart={beginMediaUpload}
                            onUploadEnd={endMediaUpload}
                            label="Upload profile photo"
                            mediaType="profileImage"
                            disabled={
                                busy ||
                                requiresRefresh ||
                                accessBlocked ||
                                Boolean(confirmation)
                            }
                            onUploaded={(media) => {
                                if (!mountedRef.current || !uploadLock.current || operationLock.current) {
                                    throw new Error("Profile editor is unavailable.");
                                }

                                if (!media.publicUrl) {
                                    throw new Error("Image URL unavailable.");
                                }

                                applyFieldChange(
                                    media.publicUrl,
                                    "profile_image_url"
                                );
                            }}
                        />

<MediaUpload
                            onUploadStart={beginMediaUpload}
                            onUploadEnd={endMediaUpload}
    label="Upload resume"
    mediaType="resume"
    disabled={
        busy ||
        requiresRefresh ||
        accessBlocked ||
        Boolean(confirmation)
    }
    onUploaded={(media) => {
        if (
            !mountedRef.current || !uploadLock.current ||
            operationLock.current ||
            !media.path
        ) {
            throw new Error(
                "Profile editor is unavailable."
            );
        }

        applyFieldChange(
            media.path,
            "resume_storage_path"
        );
    }}
/>

{values.resume_storage_path && (
    <p className="break-all text-xs text-emerald-400">
        Resume: {values.resume_storage_path}
    </p>
)}

                    </div>

                    <ProfileForm
                    values={values}
                    fieldErrors={fieldErrors}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    onReset={handleReset}
                    submitting={submitting || mediaUploading}
                    disabled={
                        mediaUploading ||
                        reloading ||
                        refreshing ||
                        requiresRefresh
                    }
                    dirty={dirty}
                />
                </>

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
