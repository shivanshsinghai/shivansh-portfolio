import { publicSupabase } from "../../lib/publicSupabaseClient";

export async function submitContactMessage(values) {
    const name = String(values.name ?? "").trim();
    const email = String(values.email ?? "").trim().toLowerCase();
    const subject = String(values.subject ?? "").trim();
    const message = String(values.message ?? "").trim();

    if (!name || name.length > 100) {
        throw new Error("Please enter a valid name.");
    }

    if (
        email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
        throw new Error("Please enter a valid email address.");
    }

    if (subject.length > 200) {
        throw new Error("Subject cannot exceed 200 characters.");
    }

    if (!message || message.length > 5000) {
        throw new Error(
            "Message must contain between 1 and 5000 characters."
        );
    }

    const { data, error } = await publicSupabase.rpc(
        "submit_contact_message",
        {
            p_sender_name: name,
            p_sender_email: email,
            p_subject: subject || null,
            p_message: message,
        }
    );

    if (error) {
        if (error.message === "Too many submissions. Please try again later.") {
            throw new Error(error.message);
        }

        if (error.message === "Contact submissions are currently unavailable.") {
            throw new Error(error.message);
        }

        throw new Error(
            "Message submission could not be confirmed. Please try again later."
        );
    }

    if (data !== true) {
        throw new Error("Message submission could not be confirmed.");
    }

    return true;
}

export const contactService = Object.freeze({
    submitContactMessage,
});