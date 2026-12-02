/** Errors surfaced to the host LLM with an actionable hint. */
export class ToolInputError extends Error {
  readonly hint?: string;
  readonly code: string;

  constructor(message: string, options: { hint?: string; code?: string } = {}) {
    super(message);
    this.name = "ToolInputError";
    this.code = options.code ?? "INVALID_INPUT";
    this.hint = options.hint;
  }
}

export class PathSafetyError extends ToolInputError {
  constructor(message: string, options: { hint?: string } = {}) {
    super(message, { ...options, code: "UNSAFE_PATH" });
    this.name = "PathSafetyError";
  }
}

export function describeError(error: unknown): string {
  if (error instanceof ToolInputError) {
    return error.hint ? `${error.message} ${error.hint}` : error.message;
  }
  if (error instanceof Error) return error.message;
  return String(error);
}
