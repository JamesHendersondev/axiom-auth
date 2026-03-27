export const isPasswordPwned = async (password: string): Promise<boolean> => {
  const data = new TextEncoder().encode(password);

  const hashBuffer = await crypto.subtle.digest('SHA-1', data);

  const hashArray = Array.from(new Uint8Array(hashBuffer));

  const hashHex = hashArray
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();

  const prefix = hashHex.slice(0, 5);
  const suffix = hashHex.slice(5, 40);

  try {
    const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);

    const response = await res.text();
    const entries = response.split('\n');

    for (const entry of entries) {
      if (entry.split(':')[0].trim() === suffix) return true;
    }
    return false;
  } catch (_error) {
    return false;
  }
};
