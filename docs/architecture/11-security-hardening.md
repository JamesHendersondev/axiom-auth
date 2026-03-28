# Architecture: Security Hardening & Active Defense

## 1. Overview: Defense in Depth

Axiom operates on the principle of **Defense in Depth**. We assume that the network is inherently hostile and that user credentials may be compromised via external breaches. To mitigate these risks, Axiom implements three active defense layers that evaluate the **context** and **behavior** of every authentication request before granting access.

## 2. Impossible Travel Detection (Physicality)

Axiom enforces the laws of physics to detect account takeovers and credential sharing. By comparing the geographical context of sequential logins, we identify attempts that are physically impossible for a human to perform.

### Implementation Details

- **Geographical Context**: We extract approximate latitude and longitude from the `cf-iplatitude` and `cf-iplongitude` headers provided by the Cloudflare Edge.
- **Distance Calculation**: We utilize the **Haversine Formula** to calculate the "Great-Circle" distance between the user's last known coordinates (persisted in the `users` table) and the current request coordinates.
- **Velocity Threshold**: We apply a heuristic threshold of **1000 km/h** (the upper limit of commercial aviation).
- **Response Strategy**: If the calculated velocity exceeds this threshold, the system emits a `SECURITY.ALERT` event via the **Transactional Outbox**. This allows for automated flagging, administrative review, or forced Step-up MFA.

## 3. Adaptive Brute-Force Protection (Rate Control)

To prevent dictionary attacks and credential stuffing, Axiom implements a multi-stage lockout mechanism that operates at the Edge.

### Implementation Details

- **Edge-First Defense**: Failed attempts are tracked in **Redis** using the `auth:attempts:{email}` key. By checking this counter at the Edge, we reject malicious traffic before it reaches our primary PostgreSQL database, preventing resource exhaustion.
- **Lockout Policy**:
  - **Threshold**: 5 failed attempts within a 10-minute window.
  - **Penalty**: A 30-minute "Cool Down" period enforced via the `auth:lockout:{email}` key.
- **User Enumeration Protection**: During a lockout, the system returns a generic `AUTH.INVALID_CREDENTIALS` error. This prevents attackers from using the lockout status to verify if an email address exists in our system.
- **Atomic Counters**: We use Redis Lua scripts to ensure that increments and expiration settings are performed as an atomic unit, preventing race conditions in high-concurrency attacks.

## 4. Breached Password Protection (Credential Intelligence)

Axiom prevents the use of "born-compromised" credentials by cross-referencing user passwords against a global database of over 12 billion leaked credentials.

### Implementation Details

- **k-Anonymity Protocol**: We utilize the **Have I Been Pwned (HIBP)** API. To preserve absolute user privacy, Axiom never sends the plaintext password or the full hash to the external service.
- **The Handshake**:
  1. A local **SHA-1** hash of the password is generated.
  2. Only the **first 5 characters** (the prefix) are sent to the HIBP API.
  3. HIBP returns a list of all leaked hash suffixes matching that prefix.
  4. Axiom performs a local match against the returned suffixes.
- **Enforcement**: Any password found in a public data breach is rejected during registration or password updates with a `BREACHED_PASSWORD` error code.
