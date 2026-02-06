import * as v from 'valibot';

const Email = v.pipe(
  v.string(),
  v.nonEmpty('Email is required.'),
  v.email('Please enter a valid email address.'),
  v.maxLength(100, 'Email must be at most 100 characters.'),
);

const Password = v.pipe(
  v.string(),
  v.nonEmpty('Password is required.'),
  v.minLength(8, 'Password must be at least 8 characters.'),
  v.maxLength(100, 'Password must be at most 100 characters.'),
);

const Name = v.pipe(v.string(), v.maxLength(100, 'Name must be at most 100 characters.'));

// Schema

export const LoginSchema = v.object({
  email: Email,
  password: Password,
});

export const RegisterSchema = v.object({
  name: v.optional(Name),
  email: Email,
  password: Password,
});

// types

export type RegisterType = v.InferInput<typeof RegisterSchema>;
export type LoginType = v.InferInput<typeof LoginSchema>;
