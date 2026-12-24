
import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
} from "vitest";

import { publicSupabase } from "../../lib/publicSupabaseClient";
import { submitContactMessage } from "./contactService";

vi.mock("../../lib/publicSupabaseClient", () => ({
    publicSupabase: {
        rpc: vi.fn(),
    },
}));

const validForm = {
    name: "Test User",
    email: "test@example.com",
    subject: "Project Inquiry",
    message: "I would like to discuss a project.",
};

describe("contactService", () => {

    beforeEach(() => {
        vi.resetAllMocks();

        publicSupabase.rpc.mockResolvedValue({
            data: true,
            error: null,
        });
    });

    // SUCCESSFUL SUBMISSION

    it("submits a valid contact message", async () => {
        const result = await submitContactMessage(validForm);

        expect(result).toBe(true);

        expect(publicSupabase.rpc).toHaveBeenCalledTimes(1);

        expect(publicSupabase.rpc).toHaveBeenCalledWith(
            "submit_contact_message",
            {
                p_sender_name: validForm.name,
                p_sender_email: validForm.email,
                p_subject: validForm.subject,
                p_message: validForm.message,
            }
        );
    });

    it("normalizes whitespace and email casing", async () => {
        await submitContactMessage({
            name: "  Test User  ",
            email: "  TEST@EXAMPLE.COM  ",
            subject: "  Inquiry  ",
            message: "  Hello  ",
        });

        expect(publicSupabase.rpc).toHaveBeenCalledWith(
            "submit_contact_message",
            {
                p_sender_name: "Test User",
                p_sender_email: "test@example.com",
                p_subject: "Inquiry",
                p_message: "Hello",
            }
        );
    });

    it("converts an empty subject to null", async () => {
        await submitContactMessage({
            ...validForm,
            subject: "   ",
        });

        expect(publicSupabase.rpc).toHaveBeenCalledWith(
            "submit_contact_message",
            expect.objectContaining({
                p_subject: null,
            })
        );
    });

    // INPUT VALIDATION

    it.each([
        ["empty name", { name: "" }, "Please enter a valid name."],

        ["long name", { name: "a".repeat(101) },
            "Please enter a valid name."],

        ["empty email", { email: "" },
            "Please enter a valid email address."],

        ["invalid email", { email: "invalid-email" },
            "Please enter a valid email address."],

        ["long email", { email: "a".repeat(250) + "@example.com" },
            "Please enter a valid email address."],

        ["long subject", { subject: "a".repeat(201) },
            "Subject cannot exceed 200 characters."],

        ["empty message", { message: "   " },
            "Message must contain between 1 and 5000 characters."],

        ["long message", { message: "a".repeat(5001) },
            "Message must contain between 1 and 5000 characters."],

    ])("rejects %s without calling Supabase", async (
        _label,
        changes,
        expectedError
    ) => {
        await expect(
            submitContactMessage({
                ...validForm,
                ...changes,
            })
        ).rejects.toThrow(expectedError);

        expect(publicSupabase.rpc).not.toHaveBeenCalled();
    });

    // BACKEND ERROR HANDLING

    it("handles rate-limit errors", async () => {
        const message =
            "Too many submissions. Please try again later.";

        publicSupabase.rpc.mockResolvedValue({
            data: null,
            error: { message },
        });

        await expect(
            submitContactMessage(validForm)
        ).rejects.toThrow(message);
    });

    it("handles disabled contact submissions", async () => {
        const message =
            "Contact submissions are currently unavailable.";

        publicSupabase.rpc.mockResolvedValue({
            data: null,
            error: { message },
        });

        await expect(
            submitContactMessage(validForm)
        ).rejects.toThrow(message);
    });

    it("hides unexpected database error details", async () => {
        publicSupabase.rpc.mockResolvedValue({
            data: null,
            error: {
                message: "Internal database error",
            },
        });

        await expect(
            submitContactMessage(validForm)
        ).rejects.toThrow(
            /^Message submission could not be confirmed\. Please try again later\.$/
        );
    });

    // UNEXPECTED RPC RESPONSES

    it.each([
        false,
        null,
        undefined,
        "true",
    ])("rejects unconfirmed RPC result: %s", async (data) => {
        publicSupabase.rpc.mockResolvedValue({
            data,
            error: null,
        });

        await expect(
            submitContactMessage(validForm)
        ).rejects.toThrow(
            "Message submission could not be confirmed."
        );
    });
});
