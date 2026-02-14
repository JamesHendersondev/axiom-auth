import * as v from 'valibot';

const Email = v.pipe(
  v.string(),
  v.trim(),
  v.toLowerCase(),
  v.nonEmpty('Email is required.'),
  v.email('Please enter a valid email address.'),
  v.maxLength(100, 'Email must be at most 100 characters.'),
);

const Password = v.pipe(
  v.string(),
  v.nonEmpty('Password is required.'),
  v.minLength(8, 'Password must be at least 8 characters.'),
  v.maxLength(1024, 'Password must be at most 1024 characters.'),
);

const Name = v.pipe(v.string(), v.maxLength(100, 'Name must be at most 100 characters.'));

// ------------------------------ Body Schema------------------------------

// Schemas and types for user login requests
export const LoginSchema = v.object({
  email: Email,
  password: Password,
});
export type LoginType = v.InferInput<typeof LoginSchema>;

// Schemas and types for user registration requests
export const registerSchema = v.object({
  name: v.optional(Name),
  email: Email,
  password: Password,
});
export type RegisterType = v.InferInput<typeof registerSchema>;

// Schemas and types for TOTP (MFA) Code Activation
export const TotpActivationSchema = v.object({
  code: v.pipe(v.string(), v.length(6)),
});
export type TotpActivationSchemaType = v.InferInput<typeof TotpActivationSchema>;

// Schemas and types for MFA Verification
export const MfaVerifySchema = v.object({
  mfaToken: v.string('MFA Token is required'),
  code: v.string('Code is required'),
});
export type MfaVerifySchemaType = v.InferInput<typeof MfaVerifySchema>;

// ------------------------ Header schema-------------------------------

// Schemas and types for authenticated requests (requires X-Tenant-Id header)
export const authHeadersSchema = v.object({
  'x-tenant-id': v.pipe(v.string(), v.uuid()),
});
export type AuthHeadersType = v.InferInput<typeof authHeadersSchema>;
