/** @jest-environment node */
import { hashIp, hashToken, newEditToken, verifyToken } from '../token';

describe('edit tokens', () => {
  it('creates long random url-safe tokens', () => {
    const a = newEditToken();
    const b = newEditToken();
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[A-Za-z0-9_-]{32}$/);
  });

  it('stores only a sha-256 hash and verifies against it', () => {
    const token = newEditToken();
    const hash = hashToken(token);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toContain(token);
    expect(verifyToken(token, hash)).toBe(true);
    expect(verifyToken(`${token}x`, hash)).toBe(false);
    expect(verifyToken('', hash)).toBe(false);
    expect(verifyToken(undefined, hash)).toBe(false);
    expect(verifyToken(token, null)).toBe(false);
  });

  it('hashes IPs with a server secret', () => {
    expect(hashIp('1.2.3.4', 's1')).toBe(hashIp('1.2.3.4', 's1'));
    expect(hashIp('1.2.3.4', 's1')).not.toBe(hashIp('1.2.3.4', 's2'));
    expect(hashIp('1.2.3.4', 's1')).not.toContain('1.2.3.4');
  });
});
