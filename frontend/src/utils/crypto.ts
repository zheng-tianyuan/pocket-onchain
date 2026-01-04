import { keccak256, toBytes } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';

/**
 * Derives a deterministic account from a password.
 * Warning: In a real production app, you might want to use PBKDF2 or scrypt
 * to prevent brute forcing, but for a simple "red envelope" keccak256 is often used
 * as a simple proof of concept.
 */
export function deriveAccountFromPassword(password: string) {
  // Hash the password to get a 32-byte private key source
  const hash = keccak256(toBytes(password));

  // Use the hash as a private key to create an account
  const account = privateKeyToAccount(hash as `0x${string}`);

  return {
    account,
    address: account.address,
    privateKey: hash as `0x${string}`
  };
}
