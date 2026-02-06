import * as v from 'valibot';

export const RegisterSchema = {
  email: v.pipe(
    v.string(),
    v.nonEmpty('Please enter your email.'),
    v.email('The email is badly formatted.'),
    v.maxLength(30, 'Your email is too long.'),
  ),
  password: v.pipe(
    v.string(),
    v.nonEmpty('Password Is required'),
    v.minLength(6, 'Password must be At Least 8 character'),
    v.maxLength(100, 'Password must be maximum 100 character'),
  ),
  name: v.pipe(v.string(), v.maxLength(100, 'name must not Extent 100 Chars')),
};

export const LoginSchema = {
  email: v.pipe(
    v.string(),
    v.nonEmpty('Please enter your email.'),
    v.email('The email is badly formatted.'),
    v.maxLength(30, 'Your email is too long.'),
  ),
  password: v.pipe(
    v.string(),
    v.nonEmpty('Password Is required'),
    v.minLength(6, 'Password must be At Least 8 character'),
    v.maxLength(100, 'Password must be maximum 100 character'),
  ),
};
