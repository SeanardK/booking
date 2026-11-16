import { ApiError, type FieldErrors } from './client';

export type Problem = { message: string; fields: FieldErrors };

export function toProblem(error: unknown): Problem {
  if (error instanceof ApiError) return { message: error.message, fields: error.fields };
  return { message: 'Something went wrong. Try again.', fields: {} };
}
