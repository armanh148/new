import { describe, expect, it } from "vitest";
import {
  FEATURE_DEFINITIONS,
  FEATURE_IDS,
  LAYOUTS,
  OPINIONATED_DEFAULTS,
  STACKS,
  USE_CASES,
  VERIFIED_REFERENCE_URLS,
  getLayoutById,
  getStackById,
  inspirationsFor,
  layoutIdsForStack,
  layoutsForStack,
  referencesForLayout,
} from "../src/registry/stacksAndLayouts.js";

describe("registry integrity", () => {
  it("has unique stack and layout IDs", () => {
    expect(new Set(STACKS.map((stack) => stack.id)).size).toBe(STACKS.length);
    expect(new Set(LAYOUTS.map((layout) => layout.id)).size).toBe(LAYOUTS.length);
  });

  it("keeps stack layoutIds and compatible layouts in sync", () => {
    for (const stack of STACKS) {
      const compatible = layoutIdsForStack(stack.id).sort();
      expect([...stack.layoutIds].sort()).toEqual(compatible);
      expect(stack.layoutIds).toContain(stack.defaultLayoutId);
    }
  });

  it("only points at real stacks from layouts", () => {
    for (const layout of LAYOUTS) {
      expect(layout.stackIds.length).toBeGreaterThan(0);
      for (const stackId of layout.stackIds) {
        expect(getStackById(stackId), `layout ${layout.id} -> ${stackId}`).toBeDefined();
      }
    }
  });

  it("has a default layout for every stack and use case", () => {
    for (const stack of STACKS) {
      expect(getLayoutById(stack.defaultLayoutId)).toBeDefined();
      expect(stack.layoutIds).toContain(stack.defaultLayoutId);
    }
    for (const useCase of USE_CASES) {
      expect(OPINIONATED_DEFAULTS.layoutByUseCase[useCase]).toBeTruthy();
    }
  });

  it("defines all feature IDs exactly once", () => {
    expect(Object.keys(FEATURE_DEFINITIONS).sort()).toEqual([...FEATURE_IDS].sort());
    for (const stack of STACKS) {
      for (const featureId of stack.featureIds) {
        expect(FEATURE_IDS).toContain(featureId);
      }
    }
  });

  it("only exposes verified official reference URLs", () => {
    for (const layout of LAYOUTS) {
      for (const reference of layout.references) {
        expect(VERIFIED_REFERENCE_URLS.has(reference.url), reference.url).toBe(true);
        expect(reference.url.startsWith("https://")).toBe(true);
      }
    }

    for (const stack of STACKS) {
      for (const layout of layoutsForStack(stack.id)) {
        for (const reference of referencesForLayout(layout, stack)) {
          expect(VERIFIED_REFERENCE_URLS.has(reference.url), reference.url).toBe(true);
        }
      }
    }
  });

  it("returns all compatible layouts when a use-case filter misses", () => {
    const result = inspirationsFor("express-api", "ecommerce");
    expect(result.layouts).toHaveLength(layoutsForStack("express-api").length);
    expect(result.warning).toMatch(/No express-api layout/);
  });

  it("filters layouts by use case when a match exists", () => {
    const result = inspirationsFor("react-vite-tailwind", "docs");
    expect(result.layouts.map((layout) => layout.id)).toEqual(["docs-three-column"]);
    expect(result.warning).toBeUndefined();
  });
});
