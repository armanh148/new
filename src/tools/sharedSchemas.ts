import { z } from "zod";
import { FEATURE_IDS, STACK_CATEGORIES, USE_CASES } from "../registry/stacksAndLayouts.js";

export const stackCategorySchema = z.enum(STACK_CATEGORIES);
export const stackCategoryInputSchema = z.enum([...STACK_CATEGORIES, "all"]);
export const useCaseSchema = z.enum(USE_CASES);
export const featureIdSchema = z.enum(FEATURE_IDS);
export const layoutKindSchema = z.enum(["ui", "api"]);
export const referenceKindSchema = z.enum(["official-docs", "official-repo", "registry", "standard"]);

export const commandSchema = z.strictObject({
  label: z.string(),
  command: z.string(),
});

export const envVarSchema = z.strictObject({
  name: z.string(),
  example: z.string(),
  description: z.string(),
  required: z.boolean(),
});

export const featureDefinitionSchema = z.strictObject({
  id: featureIdSchema,
  name: z.string(),
  description: z.string(),
});

export const layoutBlockSchema = z.strictObject({
  id: z.string(),
  role: z.string(),
  notes: z.string(),
});

export const layoutSectionSchema = z.strictObject({
  id: z.string(),
  title: z.string(),
  role: z.string(),
  blocks: z.array(layoutBlockSchema),
  notes: z.string(),
});

export const responsiveBehaviorSchema = z.strictObject({
  mobile: z.string(),
  tablet: z.string(),
  desktop: z.string(),
});

export const layoutReferenceSchema = z.strictObject({
  name: z.string(),
  url: z.string().url(),
  kind: referenceKindSchema,
});

export const layoutBlueprintSchema = z.strictObject({
  id: z.string(),
  name: z.string(),
  kind: layoutKindSchema,
  summary: z.string(),
  useCases: z.array(useCaseSchema),
  sections: z.array(layoutSectionSchema),
  responsive: responsiveBehaviorSchema,
  references: z.array(layoutReferenceSchema),
});
