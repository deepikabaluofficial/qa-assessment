import path from 'node:path';

export type Role = 'admin' | 'claimant';

/** Where the logged-in browser state (cookies + local storage) for a role is saved. */
export const authStatePath = (role: Role): string =>
  path.resolve(process.cwd(), 'tests/e2e/.auth', `${role}.json`);
