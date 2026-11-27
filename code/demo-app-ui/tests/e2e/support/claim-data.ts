import { randomUUID } from 'node:crypto';

/**
 * Business limits for a claim, taken from the backend domain rules
 * (Claim.java) and mirrored by the UI schema (claim-schemas.ts).
 */
export const CLAIM_LIMITS = {
  description: { min: 10, max: 1000 },
  location: { min: 5, max: 200 },
  amount: { min: 0.01, max: 1_000_000 },
} as const;

/** Form values exactly as a user types them. */
export interface ClaimInput {
  incidentDate: string; // yyyy-MM-dd, the format of <input type="date">
  incidentLocation: string;
  claimAmount: string;
  description: string;
}

export const dateDaysFromToday = (offsetDays: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

export const textOfLength = (length: number, filler = 'a'): string => filler.repeat(length);

/** First 8 characters of a claim id: how the UI displays it in lists. */
export const shortId = (claimId: string): string => claimId.substring(0, 8);

/**
 * A valid claim. The description carries a unique tag so a test can tell its
 * own claim apart from the others when tests run in parallel.
 */
export const buildClaim = (overrides: Partial<ClaimInput> = {}): ClaimInput => ({
  incidentDate: dateDaysFromToday(-1),
  incidentLocation: '12 Marine Drive, Mumbai',
  claimAmount: '1234.50',
  description: `E2E ${randomUUID().slice(0, 8)}: water damage from a burst pipe in the kitchen`,
  ...overrides,
});
