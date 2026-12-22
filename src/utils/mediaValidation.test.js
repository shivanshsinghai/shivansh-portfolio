import { describe, it, expect } from "vitest";
import { validateMediaPath, getMediaConfig } from "./mediaValidation";
const id = "12345678-1234-1234-1234-123456789abc";
describe("media paths", () => {
  it("accepts resume PDFs", () => expect(validateMediaPath(`resume/${id}.pdf`, "resume").isPublic).toBe(false));
  it("accepts project images", () => expect(validateMediaPath(`projects/${id}.png`, "projectImage").isPublic).toBe(true));
  it("rejects wrong folders", () => expect(() => validateMediaPath(`publications/${id}.pdf`, "resume")).toThrow());
  it("rejects traversal", () => expect(() => validateMediaPath(`resume/../${id}.pdf`, "resume")).toThrow());
  it("rejects wrong extensions", () => expect(() => validateMediaPath(`resume/${id}.png`, "resume")).toThrow());
  it("rejects unknown types", () => expect(() => getMediaConfig("unknown")).toThrow());
});
