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
export type M2MTokenType = v.InferInput<typeof M2MTokenSchema>;

export const ForgotPasswordSchema = v.object({
  email: v.pipe(v.string(), v.email()),
});
export type ForgotPasswordSchemaType = v.InferInput<typeof ForgotPasswordSchema>;

export const ResetPasswordSchema = v.object({
  token: v.pipe(v.string(), v.nonEmpty()),
  newPassword: v.pipe(
    v.string(),
    v.minLength(8, 'Password must be at least 8 characters.'),
    v.maxLength(100),
  ),
});

export type ResetPasswordSchemaType = v.InferInput<typeof ResetPasswordSchema>;

export const ChangePasswordSchema = v.object({
  currentPassword: v.string(),
  newPassword: v.pipe(
    v.string(),
    v.minLength(8, 'New password must be at least 8 characters.'),
    v.maxLength(100),
  ),
});

export type ChangePasswordSchemaType = v.InferInput<typeof ChangePasswordSchema>;

export const LoginSchema = v.object({
  email: Email,
  password: Password,
});
export type LoginType = v.InferInput<typeof LoginSchema>;

export const RegisterSchema = v.object({
  name: v.optional(Name),
  email: Email,
  password: Password,
});
export type RegisterType = v.InferInput<typeof RegisterSchema>;

export const MfaSetupSchema = v.object({
  code: v.pipe(v.string(), v.length(6)),
});
export type MfaSetupType = v.InferInput<typeof MfaSetupSchema>;

export const MfaVerifySchema = v.object({
  mfaToken: v.string('MFA Token is required'),
  code: v.string('Code is required'),
});
export type MfaVerifyType = v.InferInput<typeof MfaVerifySchema>;

export const AuthHeadersSchema = v.object({
  'x-tenant-id': v.pipe(v.string(), v.uuid()),
});
export type AuthHeadersType = v.InferInput<typeof AuthHeadersSchema>;

export const VerifyEmailSchema = v.object({
  token: v.pipe(v.string(), v.nonEmpty('Verification token is required.')),
});
export type VerifyEmailType = v.InferInput<typeof VerifyEmailSchema>;
