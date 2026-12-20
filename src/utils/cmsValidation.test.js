import { describe, expect, it } from "vitest";

import {
    getSafeUrl,
    validateUrl,

} from "./cmsValidation";

describe("CMS URL validation", () => {
    it.each([
        "https://example.com",
        "http://example.com",
        "https://github.com/example/project",
    ])("accepts valid external URL: %s", (url) => {
        expect(getSafeUrl(url)).toBe(url);
    });

    it.each([
        "javascript:alert(1)",
        "data:text/html,unsafe",
        "file:///secret.txt",
        "ftp://example.com",
        "https://user:password@example.com",
        "//example.com",
        "not-a-url",
        "/documents/book.pdf",
    ])("rejects unsafe external URL: %s", (url) => {
        expect(getSafeUrl(url)).toBeNull();
    });

    it.each([
        "/documents/book.pdf",
        "/images/profile.webp",
        "/assets/cover.png",
    ])("accepts approved local path: %s", (url) => {
        expect(getSafeUrl(url, {
            allowLocal: true,
        })).toBe(url);
    });

    it.each([
        "/documents/../secret.txt",
        "/documents/%2e%2e/secret.txt",
        "/private/secret.txt",
        "//example.com/file.pdf",
    ])("rejects unsafe local path: %s", (url) => {
        expect(getSafeUrl(url, {
            allowLocal: true,
        })).toBeNull();
    });

    it("throws an error for an invalid URL protocol", () => {
        expect(() => validateUrl("javascript:alert(1)"))
            .toThrow("URL must begin with http:// or https://.");
    });
});
