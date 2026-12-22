
const MB = 1024 * 1024;

const IMAGE_TYPES = Object.freeze({
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
});

const PDF_TYPES = Object.freeze({
    "application/pdf": "pdf",
});

export const MEDIA_CONFIG = Object.freeze({

    profileImage: Object.freeze({
        bucket: "portfolio-images",
        folder: "profile",
        maxSize: 2 * MB,
        types: IMAGE_TYPES,
        isPublic: true,
    }),

    projectImage: Object.freeze({
        bucket: "portfolio-images",
        folder: "projects",
        maxSize: 5 * MB,
        types: IMAGE_TYPES,
        isPublic: true,
    }),

    bookCover: Object.freeze({
        bucket: "portfolio-images",
        folder: "publications",
        maxSize: 5 * MB,
        types: IMAGE_TYPES,
        isPublic: true,
    }),

    resume: Object.freeze({
        bucket: "portfolio-documents",
        folder: "resume",
        maxSize: 5 * MB,
        types: PDF_TYPES,
        isPublic: false,
    }),

    bookPDF: Object.freeze({
        bucket: "portfolio-documents",
        folder: "publications",
        maxSize: 20 * MB,
        types: PDF_TYPES,
        isPublic: false,
    }),

});


export function getMediaConfig(mediaType) {

    if (!Object.hasOwn(MEDIA_CONFIG, mediaType)) {
        throw new Error("Invalid media type.");
    }

    return MEDIA_CONFIG[mediaType];
}


export function validateMediaFile(file, mediaType) {

    const config = getMediaConfig(mediaType);

    if (!(file instanceof File)) {
        throw new Error("Please select a valid file.");
    }

    if (file.size <= 0) {
        throw new Error("The selected file is empty.");
    }

    if (!Object.hasOwn(config.types, file.type)) {
        throw new Error("Unsupported file format.");
    }

    if (file.size > config.maxSize) {
        throw new Error(
            `Maximum file size is ${config.maxSize / MB} MB.`
        );
    }

    const extension = file.name
        .split(".")
        .pop()
        .toLowerCase();

    const expected = config.types[file.type];

    const validExtension =
        expected === extension ||
        (expected === "jpg" && extension === "jpeg");

    if (!validExtension) {
        throw new Error(
            "File extension does not match its format."
        );
    }

    return config;
}


export async function validateFileSignature(file) {

    const bytes = new Uint8Array(
        await file.slice(0, 12).arrayBuffer()
    );

    const matches = (signature, offset = 0) =>
        signature.every(
            (value, index) => bytes[offset + index] === value
        );

    let valid;

    switch (file.type) {

        case "image/jpeg":
            valid = matches([255, 216, 255]);
            break;

        case "image/png":
            valid = matches([
                137, 80, 78, 71, 13, 10, 26, 10,
            ]);
            break;

        case "image/webp":
            valid =
                matches([82, 73, 70, 70]) &&
                matches([87, 69, 66, 80], 8);
            break;

        case "application/pdf":
            valid = matches([37, 80, 68, 70, 45]);
            break;

        default:
            valid = false;
    }

    if (!valid) {
        throw new Error(
            "File contents do not match the selected format."
        );
    }

    return true;
}


export function createMediaPath(file, mediaType) {

    const config = validateMediaFile(file, mediaType);

    const extension = config.types[file.type];

    return (
        `${config.folder}/` +
        `${crypto.randomUUID()}.${extension}`
    );
}


export function validateMediaPath(path, mediaType) {

    const config = getMediaConfig(mediaType);

    if (typeof path !== "string") {
        throw new Error("Invalid media path.");
    }

    const parts = path.split("/");

    if (parts.length !== 2 || parts[0] !== config.folder) {
        throw new Error("Invalid media folder.");
    }

    const filename = parts[1];

    const pattern =
        /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.(jpg|png|webp|pdf)$/;

    if (!pattern.test(filename)) {
        throw new Error("Invalid media filename.");
    }

    const extension = filename.split(".").pop();

    if (!Object.values(config.types).includes(extension)) {
        throw new Error("Invalid media extension.");
    }

    return config;
}
