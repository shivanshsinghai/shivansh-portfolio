
import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
    afterEach,
} from "vitest";

import {
    render,
    screen,
    fireEvent,
    waitFor,
    cleanup,
    act,
} from "@testing-library/react";

import Contact from "./Contact";
import usePublicSettings from "../hooks/usePublicSettings";
import usePublicProfile from "../hooks/usePublicProfile";

import {
    submitContactMessage,
} from "../services/public/contactService";

vi.mock("../hooks/usePublicSettings", () => ({
    default: vi.fn(),
}));

vi.mock("../hooks/usePublicProfile", () => ({
    default: vi.fn(),
}));

vi.mock("../services/public/contactService", () => ({
    submitContactMessage: vi.fn(),
}));

const profile = {
    name: "Shivansh Singh",
    email: "test@example.com",
    location: "Bengaluru, India",
    linkedin: "https://linkedin.com/in/example",
    github: "https://github.com/example",
    githubUsername: "example",
};

const formValues = {
    name: "Test User",
    email: "visitor@example.com",
    subject: "Project Inquiry",
    message: "I would like to discuss a project.",
};

function fillForm() {
    fireEvent.change(
        screen.getByLabelText("Your Name"),
        { target: { value: formValues.name } }
    );

    fireEvent.change(
        screen.getByLabelText("Your Email"),
        { target: { value: formValues.email } }
    );

    fireEvent.change(
        screen.getByLabelText("Subject"),
        { target: { value: formValues.subject } }
    );

    fireEvent.change(
        screen.getByLabelText("Message"),
        { target: { value: formValues.message } }
    );
}

function submitForm() {
    fireEvent.click(
        screen.getByRole("button", {
            name: "Send Message",
        })
    );
}

describe("Contact component", () => {

    beforeEach(() => {
        vi.resetAllMocks();

        usePublicSettings.mockReturnValue({
            contact_enabled: true,
            maintenance_mode: false,
        });

        usePublicProfile.mockReturnValue({
            personalInfo: profile,
            loading: false,
            error: null,
            refresh: vi.fn(),
        });

        submitContactMessage.mockResolvedValue(true);
    });

    afterEach(() => {
        cleanup();
    });

    // FORM RENDERING

    it("renders all contact form fields", () => {
        render(<Contact />);

        expect(
            screen.getByLabelText("Your Name")
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText("Your Email")
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText("Subject")
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText("Message")
        ).toBeInTheDocument();
    });

    it("renders the submit button", () => {
        render(<Contact />);

        expect(
            screen.getByRole("button", {
                name: "Send Message",
            })
        ).toBeEnabled();
    });

    it("marks required fields correctly", () => {
        render(<Contact />);

        expect(
            screen.getByLabelText("Your Name")
        ).toBeRequired();

        expect(
            screen.getByLabelText("Your Email")
        ).toBeRequired();

        expect(
            screen.getByLabelText("Message")
        ).toBeRequired();

        expect(
            screen.getByLabelText("Subject")
        ).not.toBeRequired();
    });

    it("applies field length limits", () => {
        render(<Contact />);

        expect(
            screen.getByLabelText("Your Name")
        ).toHaveAttribute("maxlength", "100");

        expect(
            screen.getByLabelText("Your Email")
        ).toHaveAttribute("maxlength", "254");

        expect(
            screen.getByLabelText("Subject")
        ).toHaveAttribute("maxlength", "200");

        expect(
            screen.getByLabelText("Message")
        ).toHaveAttribute("maxlength", "5000");
    });

    // CONTACT SETTINGS

    it("hides the form when contact is disabled", () => {
        usePublicSettings.mockReturnValue({
            contact_enabled: false,
        });

        render(<Contact />);

        expect(
            screen.getByText(
                "Contact submissions are currently unavailable."
            )
        ).toBeInTheDocument();

        expect(
            screen.queryByRole("button", {
                name: "Send Message",
            })
        ).not.toBeInTheDocument();

        expect(
            submitContactMessage
        ).not.toHaveBeenCalled();
    });

    it("hides the form when settings are unavailable", () => {
        usePublicSettings.mockReturnValue(null);

        render(<Contact />);

        expect(
            screen.queryByLabelText("Your Name")
        ).not.toBeInTheDocument();
    });

    // SUCCESSFUL SUBMISSION

    it("submits the correct form values", async () => {
        render(<Contact />);

        fillForm();
        submitForm();

        await waitFor(() => {
            expect(
                submitContactMessage
            ).toHaveBeenCalledWith(formValues);
        });

        await screen.findByText(
            /message sent successfully/i
        );

        expect(
            submitContactMessage
        ).toHaveBeenCalledTimes(1);
    });

    it("displays successful submission feedback", async () => {
        render(<Contact />);

        fillForm();
        submitForm();

        expect(
            await screen.findByText(
                /message sent successfully/i
            )
        ).toBeInTheDocument();
    });

    it("clears form fields after successful submission", async () => {
        render(<Contact />);

        fillForm();
        submitForm();

        await screen.findByText(
            /message sent successfully/i
        );

        for (const label of [
            "Your Name",
            "Your Email",
            "Subject",
            "Message",
        ]) {
            expect(
                screen.getByLabelText(label)
            ).toHaveValue("");
        }
    });

    // ERROR HANDLING

    it("displays submission errors", async () => {
        submitContactMessage.mockRejectedValue(
            new Error("Unable to send message.")
        );

        render(<Contact />);

        fillForm();
        submitForm();

        expect(
            await screen.findByRole("alert")
        ).toHaveTextContent(
            "Unable to send message."
        );
    });

    it("preserves form values after failure", async () => {
        submitContactMessage.mockRejectedValue(
            new Error("Network failure")
        );

        render(<Contact />);

        fillForm();
        submitForm();

        await screen.findByRole("alert");

        expect(
            screen.getByLabelText("Your Name")
        ).toHaveValue(formValues.name);

        expect(
            screen.getByLabelText("Your Email")
        ).toHaveValue(formValues.email);

        expect(
            screen.getByLabelText("Subject")
        ).toHaveValue(formValues.subject);

        expect(
            screen.getByLabelText("Message")
        ).toHaveValue(formValues.message);
    });

    it("allows retry after a failed submission", async () => {
        submitContactMessage
            .mockRejectedValueOnce(
                new Error("Network failure")
            )
            .mockResolvedValueOnce(true);

        render(<Contact />);

        fillForm();
        submitForm();

        await screen.findByRole("alert");

        submitForm();

        expect(
            await screen.findByText(
                /message sent successfully/i
            )
        ).toBeInTheDocument();

        expect(
            submitContactMessage
        ).toHaveBeenCalledTimes(2);
    });

    it("clears previous errors when input changes", async () => {
        submitContactMessage.mockRejectedValue(
            new Error("Network failure")
        );

        render(<Contact />);

        fillForm();
        submitForm();

        await screen.findByRole("alert");

        fireEvent.change(
            screen.getByLabelText("Message"),
            {
                target: {
                    value: "Updated message",
                },
            }
        );

        expect(
            screen.queryByRole("alert")
        ).not.toBeInTheDocument();
    });

    // SUBMISSION LOCK

    it("disables inputs during submission", async () => {
        let resolveSubmission;

        submitContactMessage.mockReturnValue(
            new Promise(resolve => {
                resolveSubmission = resolve;
            })
        );

        render(<Contact />);

        fillForm();
        submitForm();

        for (const label of [
            "Your Name",
            "Your Email",
            "Subject",
            "Message",
        ]) {
            expect(
                screen.getByLabelText(label)
            ).toBeDisabled();
        }

        expect(
            screen.getByRole("button", {
                name: /sending/i,
            })
        ).toBeDisabled();

        await act(async () => {
            resolveSubmission(true);
        });

        expect(
            screen.getByRole("button", {
                name: "Send Message",
            })
        ).toBeEnabled();
    });

    it("prevents duplicate form submissions", async () => {
        let resolveSubmission;

        submitContactMessage.mockReturnValue(
            new Promise(resolve => {
                resolveSubmission = resolve;
            })
        );

        render(<Contact />);

        fillForm();

        const form = screen
            .getByLabelText("Your Name")
            .closest("form");

        fireEvent.submit(form);
        fireEvent.submit(form);
        fireEvent.submit(form);

        expect(
            submitContactMessage
        ).toHaveBeenCalledTimes(1);

        await act(async () => {
            resolveSubmission(true);
        });
    });

    it("exposes the busy state during submission", async () => {
        let resolveSubmission;

        submitContactMessage.mockReturnValue(
            new Promise(resolve => {
                resolveSubmission = resolve;
            })
        );

        render(<Contact />);

        fillForm();

        const form = screen
            .getByLabelText("Your Name")
            .closest("form");

        expect(form).toHaveAttribute(
            "aria-busy",
            "false"
        );

        submitForm();

        expect(form).toHaveAttribute(
            "aria-busy",
            "true"
        );

        await act(async () => {
            resolveSubmission(true);
        });

        expect(form).toHaveAttribute(
            "aria-busy",
            "false"
        );
    });
});
