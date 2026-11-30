import { ZodType } from 'zod';

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export type ValidationResult<T> =
  | { success: true; data: T; errors: FieldErrors<T> }
  | { success: false; errors: FieldErrors<T> };

export const validateWithZod = <T extends Record<string, unknown>>(
  schema: ZodType<T>,
  values: unknown
): ValidationResult<T> => {
  const result = schema.safeParse(values);

  if (result.success) {
    return {
      success: true,
      data: result.data,
      errors: {},
    };
  }

  const errors: FieldErrors<T> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof T | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }

  return {
    success: false,
    errors,
  };
};
