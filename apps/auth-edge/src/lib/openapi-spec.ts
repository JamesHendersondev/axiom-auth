/** biome-ignore-all lint/style/useNamingConvention: we have to use those. */

export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Axiom Auth API',
    version: '1.0.0',
    description:
      'The Edge-native authentication API for Axiom. Handles registration, login, MFA, and token issuance.',
  },
  servers: [
    { url: 'https://auth.axiom.com/v1', description: 'Production Edge' },
    { url: 'http://localhost:8787/v1', description: 'Local Development' },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'PASETO',
      },
      CookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: '__Host-refresh_token',
      },
      ManagementAuth: {
        type: 'apiKey',
        in: 'header',
        name: 'X-Axiom-API-Key',
        description: 'High-privilege key for server-to-server administrative actions.',
      },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          tenantId: { type: 'string', format: 'uuid' },
          email: { type: 'string', format: 'email' },
          name: { type: 'string', nullable: true },
          role: { type: 'string', enum: ['admin', 'member', 'moderator'] },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: { type: 'string' },
          message: { type: 'string' },
          code: { type: 'string' },
          traceId: { type: 'string' },
        },
      },
      Session: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          ipAddress: { type: 'string', nullable: true },
          userAgent: { type: 'string', nullable: true },
          isCurrent: { type: 'boolean' },
          lastActiveAt: { type: 'string', format: 'date-time' },
        },
      },
    },
    UserStatus: {
      type: 'string',
      enum: ['active', 'banned', 'suspended'],
      description: 'The administrative state of the user account.',
    },
    ManagementUser: {
      type: 'object',
      properties: {
        id: { type: 'string', format: 'uuid' },
        email: { type: 'string', format: 'email' },
        name: { type: 'string', nullable: true },
        role: { type: 'string' },
        status: { $ref: '#/components/schemas/UserStatus' },
        lastLoginAt: { type: 'string', format: 'date-time', nullable: true },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'Health Check',
        responses: {
          '200': { description: 'OK' },
        },
      },
    },
    '/auth/register': {
      post: {
        summary: 'Register a new user',
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                  name: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'User created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    code: { type: 'string' },
                    data: { $ref: '#/components/schemas/User' },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Validation Error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Authenticate a user',
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login successful or MFA required',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    code: { type: 'string' },
                    data: {
                      type: 'object',
                      properties: {
                        mfaRequired: { type: 'boolean' },
                        user: { $ref: '#/components/schemas/User' },
                        accessToken: { type: 'string' },
                        mfaToken: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          '401': {
            description: 'Unauthorized',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/auth/mfa/verify': {
      post: {
        summary: 'Verify MFA token and code',
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['mfaToken', 'code'],
                properties: {
                  mfaToken: { type: 'string' },
                  code: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'MFA verification successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    code: { type: 'string' },
                    data: {
                      type: 'object',
                      properties: {
                        user: { $ref: '#/components/schemas/User' },
                        accessToken: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          '401': {
            description: 'Invalid MFA code or token',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/auth/refresh': {
      post: {
        summary: 'Refresh Access Token',
        security: [{ CookieAuth: [] }],
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        responses: {
          '200': {
            description: 'Token refreshed',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    code: { type: 'string' },
                    data: {
                      type: 'object',
                      properties: {
                        accessToken: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          '401': {
            description: 'Invalid Session',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/auth/logout': {
      post: {
        summary: 'Logout',
        security: [{ CookieAuth: [] }],
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        responses: {
          '200': {
            description: 'Logged out successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    code: { type: 'string' },
                    data: { type: 'object' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/auth/social/{provider}': {
      get: {
        summary: 'Initiate Social Login',
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
          {
            in: 'path',
            name: 'provider',
            required: true,
            schema: { type: 'string', enum: ['google', 'github'] },
          },
          {
            in: 'query',
            name: 'redirect_to',
            required: false,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '302': {
            description: 'Redirect to OAuth provider',
          },
        },
      },
    },
    '/auth/callback/{provider}': {
      get: {
        summary: 'OAuth Provider Callback',
        parameters: [
          {
            in: 'path',
            name: 'provider',
            required: true,
            schema: { type: 'string', enum: ['google', 'github'] },
          },
          {
            in: 'query',
            name: 'code',
            required: true,
            schema: { type: 'string' },
          },
          {
            in: 'query',
            name: 'state',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '302': {
            description: 'Redirect to application',
          },
        },
      },
    },
    '/mfa/setup': {
      post: {
        summary: 'Initiate MFA Setup',
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        responses: {
          '200': {
            description: 'MFA setup initiated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    code: { type: 'string' },
                    data: {
                      type: 'object',
                      properties: {
                        qrCode: { type: 'string' },
                        secret: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/mfa/activate': {
      post: {
        summary: 'Activate MFA',
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['code'],
                properties: {
                  code: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'MFA activated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    code: { type: 'string' },
                    data: {
                      type: 'object',
                      properties: {
                        backupCodes: {
                          type: 'array',
                          items: { type: 'string' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/login': {
      get: {
        summary: 'Render the Universal Login Page',
        description: 'Returns the server-side rendered HTML login form for the scoped tenant.',
        responses: {
          '200': {
            description: 'The HTML login page',
            content: {
              'text/html': {
                schema: {
                  type: 'string',
                },
              },
            },
          },
        },
      },
    },
    '/register': {
      get: {
        summary: 'Render the Universal Registration Page',
        description:
          'Returns the server-side rendered HTML registration form for the scoped tenant.',
        responses: {
          '200': {
            description: 'The HTML registration page',
            content: {
              'text/html': {
                schema: {
                  type: 'string',
                },
              },
            },
          },
        },
      },
    },
    '/auth/export': {
      post: {
        summary: 'Initiate data export',
        security: [{ BearerAuth: [] }],
        parameters: [
          { in: 'header', name: 'X-Tenant-Id', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'Success',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: { type: 'object', properties: { jobId: { type: 'string' } } },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/auth/token': {
      post: {
        summary: 'M2M Token Handshake (Client Credentials)',
        description:
          'Exchange a Client ID and Secret for a scoped PASETO access token. Used for AI agents and microservices.',
        parameters: [
          {
            in: 'header',
            name: 'X-Tenant-Id',
            required: true,
            schema: { type: 'string', format: 'uuid' },
            description: 'The UUID of the tenant the agent belongs to.',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['grant_type', 'client_id', 'client_secret'],
                properties: {
                  grant_type: {
                    type: 'string',
                    enum: ['client_credentials'],
                    description: 'Must be "client_credentials" for M2M flows.',
                  },
                  client_id: {
                    type: 'string',
                    description: 'The public identifier for the agent.',
                  },
                  client_secret: {
                    type: 'string',
                    description: 'The raw secret key for the agent.',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Token issued successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    code: { type: 'string', example: 'TOKEN_ISSUED' },
                    data: {
                      type: 'object',
                      properties: {
                        access_token: { type: 'string' },
                        token_type: { type: 'string', example: 'Bearer' },
                        expires_in: { type: 'number', example: 3600 },
                      },
                    },
                  },
                },
              },
            },
          },
          '401': {
            description: 'Invalid credentials or mismatched Tenant ID',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
  },
  '/auth/password/forgot': {
    post: {
      summary: 'Initiate password recovery',
      description:
        'Sends a recovery email if the account exists. Always returns 200 to prevent enumeration.',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email'],
              properties: { email: { type: 'string', format: 'email' } },
            },
          },
        },
      },
      responses: {
        '200': { description: 'Recovery process initiated' },
      },
    },
  },
  '/auth/password/reset': {
    post: {
      summary: 'Reset password using token',
      description: 'Updates password and revokes all active sessions globally.',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['token', 'newPassword'],
              properties: {
                token: { type: 'string' },
                newPassword: { type: 'string', minLength: 8 },
              },
            },
          },
        },
      },
      responses: {
        '200': { description: 'Password reset successful' },
        '401': { description: 'Invalid or expired token' },
      },
    },
  },
  '/user/me/password': {
    patch: {
      summary: 'Change password (Authenticated)',
      security: [{ BearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['currentPassword', 'newPassword'],
              properties: {
                currentPassword: { type: 'string' },
                newPassword: { type: 'string', minLength: 8 },
              },
            },
          },
        },
      },
      responses: {
        '200': { description: 'Password updated successfully' },
        '401': { description: 'Incorrect current password' },
      },
    },
  },
  '/auth/verify-email': {
    post: {
      summary: 'Verify email using token',
      description: 'Consumes the verification token atomically and updates the user status.',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['token'],
              properties: {
                token: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        '200': { description: 'Email verified successfully' },
        '401': { description: 'Invalid or expired token' },
      },
    },
  },
  '/auth/verify-email/resend': {
    post: {
      summary: 'Resend verification email',
      security: [{ BearerAuth: [] }],
      parameters: [
        { in: 'header', name: 'X-Tenant-Id', required: true, schema: { type: 'string' } },
      ],
      responses: {
        '200': { description: 'Verification email queued' },
        '429': { description: 'Rate limit exceeded (wait 2 minutes)' },
      },
    },
  },
  '/user/me': {
    get: {
      summary: 'Get current user profile',
      description: 'Returns the absolute source of truth for the authenticated user.',
      security: [{ BearerAuth: [] }],
      responses: {
        '200': { description: 'Profile retrieved successfully' },
        '401': { description: 'Unauthorized' },
      },
    },
    patch: {
      summary: 'Update profile',
      description: 'Allows partial updates to the user profile (e.g., name).',
      security: [{ BearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                name: { type: 'string', minLength: 2, maxLength: 100 },
              },
            },
          },
        },
      },
      responses: {
        '200': { description: 'Profile updated successfully' },
        '400': { description: 'Validation error' },
      },
    },
  },
  '/user/me/sessions': {
    get: {
      summary: 'List active sessions',
      description: 'Returns a list of all devices currently logged into this account.',
      security: [{ BearerAuth: [] }],
      responses: {
        '200': {
          description: 'List of sessions',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: { type: 'array', items: { $ref: '#/components/schemas/Session' } },
                },
              },
            },
          },
        },
      },
    },
  },

  '/user/me/sessions/{sessionId}': {
    delete: {
      summary: 'Revoke a specific session',
      description: 'Remotely logs out a specific device. Supports IDOR protection.',
      security: [{ BearerAuth: [] }],
      parameters: [
        {
          name: 'sessionId',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
      ],
      responses: {
        '200': { description: 'Session revoked successfully' },
      },
    },
  },

  '/user/me/sessions/revoke-others': {
    post: {
      summary: 'Revoke all other sessions',
      description: 'The security "Kill Switch". Revokes all sessions except the current one.',
      security: [{ BearerAuth: [] }, { CookieAuth: [] }],
      responses: {
        '200': { description: 'All other sessions revoked' },
        '401': { description: 'Current session cookie not found' },
      },
    },
  },
  '/user/me/avatar/upload-url': {
    post: {
      summary: 'Request a presigned upload URL for an avatar',
      description:
        'Returns a temporary S3/R2 URL for a direct binary upload and the final public URL.',
      security: [{ BearerAuth: [] }],
      parameters: [
        {
          in: 'header',
          name: 'X-Tenant-Id',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['contentType'],
              properties: {
                contentType: {
                  type: 'string',
                  example: 'image/png',
                  description: 'The MIME type of the image file.',
                },
              },
            },
          },
        },
      },
      responses: {
        '200': {
          description: 'Upload ticket issued',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: {
                    type: 'object',
                    properties: {
                      uploadUrl: {
                        type: 'string',
                        description: 'The temporary URL for the PUT request.',
                      },
                      publicUrl: {
                        type: 'string',
                        description: 'The URL where the file will be accessible after upload.',
                      },
                    },
                  },
                },
              },
            },
          },
        },
        '400': { description: 'Invalid content type' },
        '401': { description: 'Unauthorized' },
      },
    },
  },
  '/user/me/avatar': {
    patch: {
      summary: 'Finalize avatar update',
      description:
        'Updates the user record with the new avatar URL after a successful cloud upload.',
      security: [{ BearerAuth: [] }],
      parameters: [
        {
          in: 'header',
          name: 'X-Tenant-Id',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['publicUrl'],
              properties: {
                publicUrl: {
                  type: 'string',
                  format: 'url',
                  description: 'The authorized public URL of the uploaded asset.',
                },
              },
            },
          },
        },
      },
      responses: {
        '200': {
          description: 'Profile updated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: {
                    type: 'object',
                    properties: {
                      avatarUrl: { type: 'string' },
                    },
                  },
                },
              },
            },
          },
        },
        '400': { description: 'Domain mismatch or invalid URL' },
      },
    },
  },
  '/management/users': {
    get: {
      summary: 'Search and List Users (Admin Only)',
      tags: ['Management'],
      security: [{ ManagementAuth: [] }],
      parameters: [
        {
          in: 'header',
          name: 'X-Tenant-Id',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
        {
          in: 'query',
          name: 'query',
          schema: { type: 'string' },
          description: 'Partial email search',
        },
        { in: 'query', name: 'limit', schema: { type: 'integer', default: 20 } },
        { in: 'query', name: 'offset', schema: { type: 'integer', default: 0 } },
      ],
      responses: {
        '200': {
          description: 'Paginated list of users',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: {
                    type: 'object',
                    properties: {
                      users: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/ManagementUser' },
                      },
                      total_count: { type: 'integer' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  '/management/users/{id}/status': {
    patch: {
      summary: 'Update User Administrative Status',
      tags: ['Management'],
      security: [{ ManagementAuth: [] }],
      parameters: [
        {
          in: 'header',
          name: 'X-Tenant-Id',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
        { in: 'path', name: 'id', required: true, schema: { type: 'string', format: 'uuid' } },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['status'],
              properties: {
                status: { $ref: '#/components/schemas/UserStatus' },
              },
            },
          },
        },
      },
      responses: {
        '200': { description: 'Status updated and sessions revoked if banned' },
        '404': { description: 'User not found' },
      },
    },
  },
  '/.well-known/openid-configuration': {
    get: {
      summary: 'OpenID Connect Discovery',
      description:
        'Returns the OIDC provider metadata. This endpoint allows OIDC-compliant libraries to auto-configure themselves.',
      tags: ['Discovery'],
      responses: {
        '200': {
          description: 'The OIDC Discovery Document',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  issuer: { type: 'string', format: 'url' },
                  authorization_endpoint: { type: 'string', format: 'url' },
                  token_endpoint: { type: 'string', format: 'url' },
                  jwks_uri: { type: 'string', format: 'url' },
                  userinfo_endpoint: { type: 'string', format: 'url' },
                  response_types_supported: { type: 'array', items: { type: 'string' } },
                  subject_types_supported: { type: 'array', items: { type: 'string' } },
                  id_token_signing_alg_values_supported: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                },
              },
            },
          },
        },
      },
    },
  },

  '/.well-known/oauth-authorization-server': {
    get: {
      summary: 'OAuth 2.0 Authorization Server Metadata',
      description:
        'Returns metadata about the authorization server configuration as defined in RFC 8414.',
      tags: ['Discovery'],
      responses: {
        '200': {
          description: 'The OAuth 2.0 Metadata Document',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                // Note: We serve the same schema as OIDC for consistency
                properties: {
                  issuer: { type: 'string', format: 'url' },
                  authorization_endpoint: { type: 'string', format: 'url' },
                  token_endpoint: { type: 'string', format: 'url' },
                  jwks_uri: { type: 'string', format: 'url' },
                },
              },
            },
          },
        },
      },
    },
  },
};
