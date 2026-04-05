import * as v from 'valibot';

export const UpdateProfileSchema = v.object({
  name: v.optional(
    v.pipe(
      v.string(),
      v.trim(),
      v.minLength(2, 'Name must be at least 2 characters.'),
      v.maxLength(100, 'Name must be at most 100 characters.'),
    ),
  ),
});

export type UpdateProfileType = v.InferInput<typeof UpdateProfileSchema>;

export const GetAvatarUploadUrlSchema = v.object({
  contentType: v.pipe(
    v.string(),
    v.description('The MIME type of the image (e.g., image/png, image/jpeg)'),
    v.check((input) => input.startsWith('image/'), 'Only image uploads are allowed.'),
  ),
});

export type GetAvatarUploadUrlType = v.InferInput<typeof GetAvatarUploadUrlSchema>;

export const FinalizeAvatarSchema = v.object({
  publicUrl: v.pipe(v.string(), v.url('The provided string must be a valid URL format.')),
});

export type FinalizeAvatarType = v.InferInput<typeof FinalizeAvatarSchema>;
