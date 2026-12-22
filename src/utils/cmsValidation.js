
/**
 * Digital Portfolio 2.0
 * Phase 5.3.1 — CMS Validation Layer
 *
 * Responsibilities:
 * - Validate administrator input.
 * - Normalize database payloads.
 * - Enforce editable field allowlists.
 * - Validate cross-field constraints.
 * - Preserve omitted fields during updates.
 *
 * Database constraints and RLS remain authoritative.
 */

// ============================================================
// 1. CONSTANTS
// ============================================================

import { validateMediaPath } from "./mediaValidation";

function documentPathField(mediaType) {
    return (value) => {
        if (value === null || value === undefined || value === "") {
            return null;
        }

        validateMediaPath(value, mediaType);

        return value;
    };
}

export const CATEGORY_THEMES = Object.freeze([
    "cyan",
    "violet",
    "emerald",
    "amber",
    "blue",
    "purple",
]);

export const PROJECT_SOURCE_TYPES = Object.freeze([
    "github",
    "manual",
]);

const POSTGRES_INTEGER_MAX = 2147483647;

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const GITHUB_USERNAME_PATTERN =
    /^(?!-)(?!.*--)[a-zA-Z0-9-]{1,39}(?<!-)$/;


// ============================================================
// 2. VALIDATION ERROR
// ============================================================

export class CMSValidationError extends Error {

    constructor(fieldErrors = {}) {

        super("Please correct the highlighted fields.");

        this.name = "CMSValidationError";
        this.code = "VALIDATION_ERROR";
        this.fieldErrors = fieldErrors;
        this.retryable = false;
    }
}


// ============================================================
// 3. INTERNAL HELPERS
// ============================================================

function hasOwn(object, key) {

    return Object.prototype.hasOwnProperty.call(object, key);
}


function isPlainObject(value) {

    if (value === null || typeof value !== "object") {
        return false;
    }

    const prototype = Object.getPrototypeOf(value);

    return prototype === Object.prototype || prototype === null;
}


function isEmpty(value) {

    return (
        value === null ||
        value === undefined ||
        (typeof value === "string" && value.trim() === "")
    );
}


function assertObject(data) {

    if (!isPlainObject(data)) {

        throw new CMSValidationError({
            _form: "Invalid form data.",
        });
    }
}


// ============================================================
// 4. SHARED VALIDATION FUNCTIONS
// ============================================================

export function validateRequiredText(
    value,
    label = "This field"
) {

    if (typeof value !== "string" || value.trim() === "") {

        throw new Error(`${label} is required.`);
    }

    return value.trim();
}


export function normalizeOptionalText(
    value,
    label = "This field"
) {

    if (isEmpty(value)) {
        return null;
    }

    if (typeof value !== "string") {

        throw new Error(`${label} must be text.`);
    }

    return value.trim();
}


export function validateEmail(value) {

    const email = normalizeOptionalText(value, "Email");

    if (email === null) {
        return null;
    }

    if (email.length > 254 || !EMAIL_PATTERN.test(email)) {

        throw new Error("Enter a valid email address.");
    }

    return email;
}


export function validateUrl(
    value,
    {
        label = "URL",
        allowLocal = false,
    } = {}
) {

    const url = normalizeOptionalText(value, label);

    if (url === null) {
        return null;
    }

    // Reject control characters and ambiguous backslashes.

    // eslint-disable-next-line no-control-regex -- Reject unsafe control characters in URLs.
    if (/[\u0000-\u001F\u007F\\]/.test(url)) {

        throw new Error(`${label} contains invalid characters.`);
    }

    // Allow approved root-relative public asset paths.

    if (allowLocal && url.startsWith("/")) {

        const allowedPrefixes = [
            "/images/",
            "/documents/",
            "/assets/",
        ];

        let decodedPath;

        try {

            decodedPath = decodeURIComponent(url);

        } catch {

            throw new Error(`${label} contains an invalid path.`);
        }

        const safeLocalPath =
            allowedPrefixes.some(
                (prefix) => decodedPath.startsWith(prefix)
            ) &&
            !decodedPath.startsWith("//") &&
            !decodedPath.includes("\\") &&
            !decodedPath.includes("%") &&
            // eslint-disable-next-line no-control-regex -- Reject unsafe control characters in URLs.
            !/[\u0000-\u001F\u007F?#]/.test(decodedPath) &&
            !decodedPath
                .split("/")
                .some((part) => part === "." || part === "..");

        if (!safeLocalPath) {

            throw new Error(
                `${label} must use an approved public asset path.`
            );
        }

        return url;
    }

    // Only absolute HTTP and HTTPS URLs are permitted.

    if (!/^https?:\/\//i.test(url)) {

        throw new Error(
            `${label} must begin with http:// or https://.`
        );
    }

    let parsedUrl;

    try {

        parsedUrl = new URL(url);

    } catch {

        throw new Error(`Enter a valid ${label.toLowerCase()}.`);
    }

    if (
        !["http:", "https:"].includes(parsedUrl.protocol) ||
        !parsedUrl.hostname ||
        parsedUrl.username ||
        parsedUrl.password
    ) {

        throw new Error(`Enter a safe ${label.toLowerCase()}.`);
    }

    return url;
}


export function validateInteger(
    value,
    {
        label = "Value",
        min = 0,
        max = POSTGRES_INTEGER_MAX,
        required = true,
    } = {}
) {

    if (isEmpty(value)) {

        if (!required) {
            return null;
        }

        throw new Error(`${label} is required.`);
    }

    let number;

    if (typeof value === "number") {

        number = value;

    } else if (
        typeof value === "string" &&
        /^[+-]?\d+$/.test(value.trim())
    ) {

        number = Number(value.trim());

    } else {

        throw new Error(`${label} must be a whole number.`);
    }

    if (!Number.isSafeInteger(number)) {

        throw new Error(`${label} must be a safe whole number.`);
    }

    if (number < min || number > max) {

        throw new Error(
            `${label} must be between ${min} and ${max}.`
        );
    }

    return number;
}


export function validateDate(
    value,
    {
        label = "Date",
        required = false,
    } = {}
) {

    if (isEmpty(value)) {

        if (!required) {
            return null;
        }

        throw new Error(`${label} is required.`);
    }

    if (typeof value !== "string") {

        throw new Error(`${label} must be a valid date.`);
    }

    const date = value.trim();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {

        throw new Error(`${label} must use YYYY-MM-DD format.`);
    }

    const [year, month, day] = date.split("-").map(Number);

    if (year < 1 || month < 1 || month > 12) {

        throw new Error(`${label} is not a valid calendar date.`);
    }

    const leapYear =
        year % 4 === 0 &&
        (year % 100 !== 0 || year % 400 === 0);

    const daysInMonth = [
        31,
        leapYear ? 29 : 28,
        31,
        30,
        31,
        30,
        31,
        31,
        30,
        31,
        30,
        31,
    ];

    if (day < 1 || day > daysInMonth[month - 1]) {

        throw new Error(`${label} is not a valid calendar date.`);
    }

    return date;
}


export function validateUUID(
    value,
    label = "Record ID"
) {

    if (
        typeof value !== "string" ||
        !UUID_PATTERN.test(value.trim())
    ) {

        throw new Error(`${label} is invalid.`);
    }

    return value.trim().toLowerCase();
}


export function normalizeStringArray(
    value,
    {
        label = "Items",
        separator = "list",
    } = {}
) {

    if (isEmpty(value)) {
        return [];
    }

    let items;

    if (Array.isArray(value)) {

        items = value;

    } else if (typeof value === "string") {

        items =
            separator === "paragraph"
                ? value.split(/\r?\n\s*\r?\n/)
                : value.split(/[,\r\n]+/);

    } else {

        throw new Error(`${label} must contain text values.`);
    }

    if (items.some((item) => typeof item !== "string")) {

        throw new Error(`${label} must contain only text values.`);
    }

    return items
        .map((item) => item.trim())
        .filter(Boolean);
}


export function validateBoolean(
    value,
    label = "This field"
) {

    if (value === true || value === false) {
        return value;
    }

    if (value === "true") {
        return true;
    }

    if (value === "false") {
        return false;
    }

    throw new Error(`${label} must be true or false.`);
}


export function validateEnum(
    value,
    allowedValues,
    label = "This field"
) {

    if (
        typeof value !== "string" ||
        !allowedValues.includes(value.trim())
    ) {

        throw new Error(
            `${label} must be one of: ${allowedValues.join(", ")}.`
        );
    }

    return value.trim();
}


export function validateGithubUsername(value) {

    const username = normalizeOptionalText(
        value,
        "GitHub username"
    );

    if (username === null) {
        return null;
    }

    if (!GITHUB_USERNAME_PATTERN.test(username)) {

        throw new Error("Enter a valid GitHub username.");
    }

    return username;
}


export function validateGithubRepoId(value) {

    return validateInteger(value, {
        label: "GitHub repository ID",
        min: 1,
        max: Number.MAX_SAFE_INTEGER,
        required: false,
    });
}


// ============================================================
// 5. REUSABLE FIELD RULES
// ============================================================

const requiredText = (label) => (value) =>
    validateRequiredText(value, label);


const optionalText = (label) => (value) =>
    normalizeOptionalText(value, label);


const booleanField = (label) => (value) =>
    validateBoolean(value, label);


const urlField = (
    label,
    allowLocal = false
) => (value) =>
    validateUrl(value, { label, allowLocal });


const arrayField = (
    label,
    separator = "list"
) => (value) =>
    normalizeStringArray(value, { label, separator });


const dateField = (
    label,
    required = false
) => (value) =>
    validateDate(value, { label, required });


const integerField = (
    label,
    min = 0,
    max = POSTGRES_INTEGER_MAX,
    required = true
) => (value) =>
    validateInteger(value, {
        label,
        min,
        max,
        required,
    });


const COMMON_RULES = {

    display_order: integerField("Display order"),

    is_published: booleanField("Publication status"),
};


const COMMON_DEFAULTS = {

    display_order: 0,

    is_published: false,
};


// ============================================================
// 6. MODULE FIELD ALLOWLISTS
// ============================================================

const PROFILE_RULES = {

    full_name: requiredText("Full name"),

    short_name: requiredText("Short name"),

    title: requiredText("Professional title"),

    roles: arrayField("Roles"),

    tagline: optionalText("Tagline"),

    location: optionalText("Location"),

    email: validateEmail,

    profile_image_url: urlField("Profile image URL", true),

    resume_url: urlField("Resume URL", true),

    resume_storage_path: documentPathField("resume"),

    github_url: urlField("GitHub URL"),

    github_username: validateGithubUsername,

    linkedin_url: urlField("LinkedIn URL"),

    availability: optionalText("Availability"),

    about: arrayField("About", "paragraph"),

    interests: arrayField("Interests"),

    is_published: booleanField("Publication status"),
};


const SKILL_CATEGORY_RULES = {

    name: requiredText("Category name"),

    icon: requiredText("Category icon"),

    theme: (value) =>
        validateEnum(value, CATEGORY_THEMES, "Category theme"),

    is_learning: booleanField("Learning status"),

    ...COMMON_RULES,
};


const SKILL_RULES = {

    category_id: (value) =>
        validateUUID(value, "Category ID"),

    name: requiredText("Skill name"),

    ...COMMON_RULES,
};


const EDUCATION_RULES = {

    degree: requiredText("Degree"),

    institution: requiredText("Institution"),

    location: optionalText("Location"),

    graduation_year: integerField(
        "Graduation year",
        1900,
        2200
    ),

    ...COMMON_RULES,
};


const TRAINING_RULES = {

    title: requiredText("Training title"),

    institution: requiredText("Institution"),

    location: optionalText("Location"),

    start_date: dateField("Start date", true),

    end_date: dateField("End date"),

    is_ongoing: booleanField("Ongoing status"),

    description: optionalText("Description"),

    ...COMMON_RULES,
};


const CERTIFICATION_RULES = {

    title: requiredText("Certification title"),

    issuer: requiredText("Issuer"),

    platform: optionalText("Platform"),

    issued_date: dateField("Issue date"),

    duration_hours: integerField(
        "Duration",
        0,
        POSTGRES_INTEGER_MAX,
        false
    ),

    credential_id: optionalText("Credential ID"),

    credential_url: urlField("Credential URL"),

    description: optionalText("Description"),

    skills: arrayField("Skills"),

    ...COMMON_RULES,
};


const PROJECT_RULES = {

    github_repo_id: validateGithubRepoId,

    source_type: (value) =>
        validateEnum(
            value,
            PROJECT_SOURCE_TYPES,
            "Project source"
        ),

    title: requiredText("Project title"),

    description: optionalText("Description"),

    github_url: urlField("GitHub URL"),

    demo_url: urlField("Demo URL"),

    image_url: urlField("Project image URL", true),

    language: optionalText("Programming language"),

    technologies: arrayField("Technologies"),

    is_featured: booleanField("Featured status"),

    ...COMMON_RULES,
};


const PUBLICATION_RULES = {

    title: requiredText("Publication title"),

    subtitle: optionalText("Subtitle"),

    author: requiredText("Author"),

    category: optionalText("Category"),

    publication_type: requiredText("Publication type"),

    publication_date: dateField("Publication date"),

    genre: optionalText("Genre"),

    description: arrayField("Description", "paragraph"),

    chapters: integerField(
        "Chapter count",
        1,
        POSTGRES_INTEGER_MAX,
        false
    ),

    pages: integerField(
        "Page count",
        1,
        POSTGRES_INTEGER_MAX,
        false
    ),

    themes: arrayField("Themes"),

    cover_image_url: urlField("Cover image URL", true),

    pdf_url: urlField("PDF URL", true),

    pdf_storage_path: documentPathField("bookPDF"),

    download_filename: optionalText("Download filename"),

    is_free: booleanField("Free access"),

    allow_download: booleanField("Allow download"),

    ...COMMON_RULES,
};


// ============================================================
// 7. SHARED VALIDATION ENGINE
// ============================================================

function validateRecord(
    data,
    {
        rules,
        required = [],
        defaults = {},
        crossFields = [],
        crossValidate = null,
    },
    {
        mode = "create",
        current = null,
    } = {}
) {

    assertObject(data);

    if (!["create", "update"].includes(mode)) {

        throw new CMSValidationError({
            _form: "Invalid validation mode.",
        });
    }

    if (current !== null) {
        assertObject(current);
    }

    const payload = {};
    const errors = {};

    // Process only explicitly allowed database fields.

    for (const [field, validator] of Object.entries(rules)) {

        const provided =
            hasOwn(data, field) &&
            data[field] !== undefined;

        let value;

        if (provided) {

            value = data[field];

        } else if (
            mode === "create" &&
            hasOwn(defaults, field)
        ) {

            value = defaults[field];

        } else if (
            mode === "create" &&
            required.includes(field)
        ) {

            value = undefined;

        } else {

            continue;
        }

        try {

            payload[field] = validator(value);

        } catch (error) {

            errors[field] = error.message;
        }
    }

    if (Object.keys(errors).length > 0) {

        throw new CMSValidationError(errors);
    }

    if (Object.keys(payload).length === 0) {

        throw new CMSValidationError({
            _form: "No editable fields were provided.",
        });
    }

    // Validate related fields together when necessary.

    const shouldCrossValidate =
        crossValidate &&
        (
            mode === "create" ||
            crossFields.some(
                (field) => hasOwn(payload, field)
            )
        );

    if (shouldCrossValidate) {

        const effective = {};

        for (const field of crossFields) {

            if (hasOwn(payload, field)) {

                effective[field] = payload[field];

            } else if (
                mode === "update" &&
                current &&
                hasOwn(current, field)
            ) {

                try {

                    effective[field] =
                        rules[field](current[field]);

                } catch (error) {

                    errors[field] = error.message;
                }

            } else {

                errors[field] =
                    "Existing record data is required for validation.";
            }
        }

        if (Object.keys(errors).length === 0) {

            crossValidate(effective, errors);
        }
    }

    if (Object.keys(errors).length > 0) {

        throw new CMSValidationError(errors);
    }

    return payload;
}


// ============================================================
// 8. PROFILE VALIDATION
// ============================================================

export function validateProfile(data) {

    // The profile is an existing singleton record.
    // Creation and deletion are not exposed through the CMS.

    return validateRecord(
        data,
        {
            rules: PROFILE_RULES,
        },
        {
            mode: "update",
        }
    );
}


// ============================================================
// 9. SKILL CATEGORY VALIDATION
// ============================================================

export function validateSkillCategory(data, options = {}) {

    return validateRecord(
        data,
        {
            rules: SKILL_CATEGORY_RULES,

            required: ["name"],

            defaults: {
                icon: "</>",
                theme: "cyan",
                is_learning: false,
                ...COMMON_DEFAULTS,
            },
        },
        options
    );
}


// ============================================================
// 10. SKILL VALIDATION
// ============================================================

export function validateSkill(data, options = {}) {

    return validateRecord(
        data,
        {
            rules: SKILL_RULES,

            required: [
                "category_id",
                "name",
            ],

            defaults: {
                ...COMMON_DEFAULTS,
            },
        },
        options
    );
}


// ============================================================
// 11. EDUCATION VALIDATION
// ============================================================

export function validateEducation(data, options = {}) {

    return validateRecord(
        data,
        {
            rules: EDUCATION_RULES,

            required: [
                "degree",
                "institution",
                "graduation_year",
            ],

            defaults: {
                ...COMMON_DEFAULTS,
            },
        },
        options
    );
}


// ============================================================
// 12. TRAINING VALIDATION
// ============================================================

function validateTrainingDates(data, errors) {

    const {
        start_date,
        end_date,
        is_ongoing,
    } = data;

    if (is_ongoing && end_date !== null) {

        errors.end_date =
            "Ongoing training must not have an end date.";
    }

    if (!is_ongoing && end_date === null) {

        errors.end_date =
            "End date is required for completed training.";
    }

    if (
        end_date !== null &&
        end_date < start_date
    ) {

        errors.end_date =
            "End date cannot precede the start date.";
    }
}


export function validateTraining(data, options = {}) {

    return validateRecord(
        data,
        {
            rules: TRAINING_RULES,

            required: [
                "title",
                "institution",
                "start_date",
            ],

            defaults: {
                end_date: null,
                is_ongoing: false,
                ...COMMON_DEFAULTS,
            },

            crossFields: [
                "start_date",
                "end_date",
                "is_ongoing",
            ],

            crossValidate: validateTrainingDates,
        },
        options
    );
}


// ============================================================
// 13. CERTIFICATION VALIDATION
// ============================================================

export function validateCertification(data, options = {}) {

    return validateRecord(
        data,
        {
            rules: CERTIFICATION_RULES,

            required: [
                "title",
                "issuer",
            ],

            defaults: {
                skills: [],
                ...COMMON_DEFAULTS,
            },
        },
        options
    );
}


// ============================================================
// 14. PROJECT VALIDATION
// ============================================================

function validateProjectSource(data, errors) {

    const {
        source_type,
        github_repo_id,
    } = data;

    if (
        source_type === "github" &&
        github_repo_id === null
    ) {

        errors.github_repo_id =
            "GitHub projects require a valid repository ID.";
    }

    if (
        source_type === "manual" &&
        github_repo_id !== null
    ) {

        errors.github_repo_id =
            "Manual projects must not have a repository ID.";
    }
}


export function validateProject(data, options = {}) {

    return validateRecord(
        data,
        {
            rules: PROJECT_RULES,

            required: ["title"],

            defaults: {
                source_type: "manual",
                github_repo_id: null,
                technologies: [],
                is_featured: false,
                ...COMMON_DEFAULTS,
            },

            crossFields: [
                "source_type",
                "github_repo_id",
            ],

            crossValidate: validateProjectSource,
        },
        options
    );
}


// ============================================================
// 15. PUBLICATION VALIDATION
// ============================================================

export function validatePublication(data, options = {}) {

    return validateRecord(
        data,
        {
            rules: PUBLICATION_RULES,

            required: [
                "title",
                "author",
            ],

            defaults: {
                publication_type: "Book",
                description: [],
                themes: [],
                is_free: true,
                allow_download: true,
                ...COMMON_DEFAULTS,
            },
        },
        options
    );
}


export function getSafeUrl(value, { allowLocal = false } = {}) {

    try {

        return validateUrl(value, { allowLocal });

    } catch {

        return null;
    }
}
