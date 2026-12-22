import { describe, it, expect, vi, beforeEach } from "vitest";
const { sign } = vi.hoisted(() => ({ sign: vi.fn() }));
vi.mock("../../lib/publicSupabaseClient", () => ({ publicSupabase: { storage: { from: () => ({ createSignedUrl: sign }) } } }));
import { getPublicResumeUrl, getPublicBookUrl } from "./documentService";
const path = "resume/12345678-1234-1234-1234-123456789abc.pdf";
describe("document delivery", () => {
  beforeEach(() => sign.mockReset());
  it("signs published resume for 300 seconds", async () => {
    sign.mockResolvedValue({ data: { signedUrl: "https://example.com/signed" } });
    expect(await getPublicResumeUrl({ is_published: true, resume_storage_path: path })).toBe("https://example.com/signed");
    expect(sign).toHaveBeenCalledWith(path, 300);
  });
  it("rejects unpublished resumes", async () => { await expect(getPublicResumeUrl({ is_published: false, resume_storage_path: path })).rejects.toThrow(); expect(sign).not.toHaveBeenCalled(); });
  it("rejects nonfree books", async () => { await expect(getPublicBookUrl({ is_published: true, is_free: false })).rejects.toThrow(); expect(sign).not.toHaveBeenCalled(); });
  it("does not fall back after signing failure", async () => { sign.mockResolvedValue({ error: new Error("denied") }); await expect(getPublicResumeUrl({ is_published: true, resume_storage_path: path, resume_url: "/documents/resume.pdf" })).rejects.toThrow(); });
});
