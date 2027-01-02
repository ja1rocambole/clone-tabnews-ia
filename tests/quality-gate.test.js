import { describe, expect, it, vi } from "vitest";

const unused = "lint should reject this";

vi.mock("pg");

describe("temporary quality gate check", () => {
  it("fails when an assertion is not executed", () => {
    const assertion = () => expect(true).toBe(true);
    void assertion;
  });
});
