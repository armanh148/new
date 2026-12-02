import { describe, expect, it } from "vitest";
import {
  FEATURE_IDS,
  LAYOUTS,
  STACKS,
  VERIFIED_REFERENCE_URLS,
} from "../src/registry/stacksAndLayouts.js";
import {
  getLayoutInspirations,
  getLayoutInspirationsInputSchema,
  getLayoutInspirationsOutputSchema,
} from "../src/tools/getLayoutInspirations.js";
import {
  getStackOptions,
  getStackOptionsInputSchema,
  getStackOptionsOutputSchema,
} from "../src/tools/getStackOptions.js";
import { generateProjectScaffoldInputSchema } from "../src/tools/generateProjectScaffold.js";
import { ToolInputError } from "../src/lib/errors.js";

describe("tool schemas", () => {
  it("accepts empty get_stack_options input and validates output", () => {
    const parsedInput = getStackOptionsInputSchema.parse({});
    const output = getStackOptions(parsedInput);
    expect(() => getStackOptionsOutputSchema.parse(output)).not.toThrow();
    expect(output.stacks).toHaveLength(STACKS.length);
    expect(output.category).toBe("all");
  });

  it("filters stacks by category", () => {
    const output = getStackOptions({ category: "backend" });
    expect(output.stacks.length).toBeGreaterThan(0);
    expect(output.stacks.every((stack) => stack.category === "backend")).toBe(true);
    expect(() => getStackOptionsOutputSchema.parse(output)).not.toThrow();
  });

  it("rejects unknown categories", () => {
    expect(() => getStackOptions({ category: "mobile" as never })).toThrow();
  });

  it("validates layout inspiration output for every stack", () => {
    for (const stack of STACKS) {
      const output = getLayoutInspirations({ stackId: stack.id });
      expect(getLayoutInspirationsOutputSchema.safeParse(output).success).toBe(true);
      expect(output.layouts.length).toBeGreaterThan(0);
      for (const layout of output.layouts) {
        for (const reference of layout.references) {
          expect(VERIFIED_REFERENCE_URLS.has(reference.url), reference.url).toBe(true);
        }
      }
    }
  });

  it("rejects unknown stacks with a hint", () => {
    expect(() => getLayoutInspirations({ stackId: "nope" })).toThrow(ToolInputError);
    try {
      getLayoutInspirations({ stackId: "nope" });
    } catch (error) {
      expect((error as ToolInputError).hint).toContain("Valid stack IDs");
    }
  });

  it("validates layout input strictness", () => {
    expect(getLayoutInspirationsInputSchema.safeParse({ stackId: "react-vite-tailwind" }).success).toBe(true);
    expect(
      getLayoutInspirationsInputSchema.safeParse({ stackId: "react-vite-tailwind", extra: true }).success,
    ).toBe(false);
  });

  it("validates scaffold input strictness and feature IDs", () => {
    const valid = {
      projectName: "my-app",
      stackId: "react-vite-tailwind",
      layoutId: "saas-bento-grid",
      features: [...FEATURE_IDS],
    };

    expect(generateProjectScaffoldInputSchema.safeParse(valid).success).toBe(true);
    expect(generateProjectScaffoldInputSchema.safeParse({ ...valid, extra: true }).success).toBe(false);
    expect(generateProjectScaffoldInputSchema.safeParse({ ...valid, features: ["bad"] }).success).toBe(false);
    expect(generateProjectScaffoldInputSchema.safeParse({ ...valid, projectName: "" }).success).toBe(false);
  });

  it("keeps every layout reachable from at least one stack", () => {
    for (const layout of LAYOUTS) {
      expect(layout.stackIds.length).toBeGreaterThan(0);
    }
  });
});
