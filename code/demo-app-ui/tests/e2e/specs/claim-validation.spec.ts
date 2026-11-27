import { CLAIM_LIMITS, buildClaim, textOfLength } from '../support/claim-data';
import { expect, test } from '../fixtures';

/**
 * Boundary tests for the claim rules. The numbers come from CLAIM_LIMITS, so a
 * change to a business rule is a one-line change here.
 */
test.describe('Claim validation: step 1 (incident details)', () => {
  const rejectedAmounts = [
    { amount: '0', message: 'Claim amount must be at least $0.01' },
    { amount: String(CLAIM_LIMITS.amount.max + 0.01), message: 'Claim amount cannot exceed $1,000,000' },
  ];
  for (const { amount, message } of rejectedAmounts) {
    test(`rejects an amount of ${amount}`, async ({ newClaim }) => {
      await newClaim.goto();
      await newClaim.fillIncidentDetails(buildClaim({ claimAmount: amount }));

      await expect(newClaim.fieldError(message)).toBeVisible();
      await expect(newClaim.next).toBeDisabled();
    });
  }


  test(`rejects a location shorter than ${CLAIM_LIMITS.location.min} characters`, async ({
    newClaim,
  }) => {
    await newClaim.goto();
    await newClaim.fillIncidentDetails(
      buildClaim({ incidentLocation: textOfLength(CLAIM_LIMITS.location.min - 1) }),
    );

    await expect(newClaim.fieldError('Location must be at least 5 characters')).toBeVisible();
    await expect(newClaim.next).toBeDisabled();
  });
});

test.describe('Claim validation: step 2 (description)', () => {
  test.beforeEach(async ({ newClaim }) => {
    await newClaim.goto();
    await newClaim.completeStep1(buildClaim());
  });

  test(`rejects a description shorter than ${CLAIM_LIMITS.description.min} characters`, async ({
    newClaim,
  }) => {
    await newClaim.fillDescription(textOfLength(CLAIM_LIMITS.description.min - 1));

    await expect(newClaim.fieldError('Description must be at least 10 characters')).toBeVisible();
    await expect(newClaim.next).toBeDisabled();
  });
});
