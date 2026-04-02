# Data Portability & The Axiom Exit Strategy

## 1. Philosophy: Zero Vendor Lock-in

At Axiom, we believe that "Quality is a constraint, not a feature." This philosophy extends to how we handle your data. We believe you should stay with Axiom because our service is superior, not because your data is trapped.

Project Axiom provides a "Radical Portability" engine that allows Tenant Owners to export their entire dataset—including cryptographic password hashes—at any time. This ensures a seamless transition should you choose to migrate to a different identity provider or an in-house solution.

## 2. File Format: JSONL (JSON Lines)

All data exports are provided in **Newline-Delimited JSON (JSONL)** format.

### Why JSONL?

Unlike a standard JSON array (`[...]`), which requires the entire file to be parsed into memory at once, JSONL treats each line as a valid, independent JSON object. This allows you to process multi-gigabyte export files using standard streaming tools (like `readline` in Node.js or `jq` in the terminal) with a flat memory footprint.

**Example structure:**

```json
{"id":"uuid-1","email":"anna@corp.com","name":"Anna","identities":[{"provider":"email","passwordHash":"..."}]}
{"id":"uuid-2","email":"bob@corp.com","name":"Bob","identities":[{"provider":"google","providerId":"12345"}]}
```

## 3. Data Schema

Each line in the export file represents a single User record with the following fields:

| Field        | Type    | Description                                             |
| :----------- | :------ | :------------------------------------------------------ |
| `id`         | UUID    | The unique internal identifier for the user.            |
| `email`      | String  | The user's primary email address.                       |
| `name`       | String  | The user's full name (if provided).                     |
| `role`       | Enum    | The user's system-level role (`admin`, `member`, etc.). |
| `createdAt`  | ISO8601 | The timestamp when the user was originally created.     |
| `identities` | Array   | A list of credentials linked to this user.              |

### Identity Object

Each object in the `identities` array contains:

- `provider`: The auth source (e.g., `email`, `google`, `github`).
- `providerId`: The unique ID from that provider.
- `passwordHash`: The Argon2id hash (only present for `email` provider).

## 4. Password Migration (Argon2id)

Axiom uses the industry-standard **Argon2id** algorithm for password hashing. To verify these hashes in your new system without forcing a password reset, use the following parameters:

- **Algorithm:** Argon2id
- **Memory Cost (m):** 65536 (64 MB)
- **Time Cost (t):** 3
- **Parallelism (p):** 1
- **Hash Length:** 32 bytes
- **Format:** Standard Modular Crypt Format (starts with `$argon2id$v=19$m=65536...`)

The `passwordHash` string includes the salt and the parameters required for verification. Most modern libraries (e.g., `node-argon2`, `passlib` for Python, or `argon2-cffi`) can verify these strings natively.

## 5. Security & Handling

**CRITICAL WARNING:** Data export files contain **Personally Identifiable Information (PII)** and sensitive cryptographic hashes.

1. **Encryption at Rest:** Ensure the downloaded file is stored on an encrypted volume.
2. **Secure Disposal:** Once your migration is complete, use a secure deletion tool to wipe the export file from your local machine.
3. **Access Control:** Never share the download link. Presigned URLs expire after 24 hours, but the data within remains sensitive forever.
