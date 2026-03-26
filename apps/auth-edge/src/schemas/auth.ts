/** biome-ignore-all lint/style/useNamingConvention: It's okay for validations. */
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

export const M2MTokenSchema = v.object({
  grant_type: v.literal(
    'client_credentials',
    'Only client_credentials grant type is supported for this endpoint.',
  ),
  client_id: v.pipe(v.string(), v.nonEmpty('client_id is required.')),
  client_secret: v.pipe(v.string(), v.nonEmpty('client_secret is required.')),
});

// ------------------------------ Body Schema------------------------------
export type M2MTokenType = v.InferInput<typeof M2MTokenSchema>;

// Schemas and types for user login requests
export const LoginSchema = v.object({
  email: Email,
  password: Password,
});
export type LoginType = v.InferInput<typeof LoginSchema>;

// Schemas and types for user registration requests
export const RegisterSchema = v.object({
  name: v.optional(Name),
  email: Email,
  password: Password,
});
export type RegisterType = v.InferInput<typeof RegisterSchema>;

// Schemas and types for TOTP (MFA) Code Activation
export const MfaSetupSchema = v.object({
  code: v.pipe(v.string(), v.length(6)),
});
export type MfaSetupType = v.InferInput<typeof MfaSetupSchema>;

// Schemas and types for MFA Verification
export const MfaVerifySchema = v.object({
  mfaToken: v.string('MFA Token is required'),
  code: v.string('Code is required'),
});
export type MfaVerifyType = v.InferInput<typeof MfaVerifySchema>;

// ------------------------ Header schema-------------------------------

// Schemas and types for authenticated requests (requires X-Tenant-Id header)
export const AuthHeadersSchema = v.object({
  'x-tenant-id': v.pipe(v.string(), v.uuid()),
});
export type AuthHeadersType = v.InferInput<typeof AuthHeadersSchema>;
