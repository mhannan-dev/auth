import { ZodError } from 'zod';

export function toFieldErrors(error: ZodError): Record<string, string> {
    return error.issues.reduce<Record<string, string>>((carry, issue) => {
        const key = issue.path.join('.');

        if (key && !carry[key]) {
            carry[key] = issue.message;
        }

        return carry;
    }, {});
}
