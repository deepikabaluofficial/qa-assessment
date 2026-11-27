import { buildClaim } from '../support/claim-data';
import { expect, test } from '../fixtures';

test.describe('Claim submission', () => {
  test('a claimant submits a valid claim and sees it listed as Submitted', async ({
    newClaim,
    claimsList,
    claimantPage,
  }) => {
    const claim = buildClaim({ claimAmount: '1234.50' });

    const claimId = await newClaim.submit(claim);

    await expect(claimantPage).toHaveURL(/\/claims$/);
    const row = claimsList.rowFor(claimId);
    await expect(row).toBeVisible();
    await expect(row).toContainText('Submitted');
    await expect(row).toContainText('$1,234.50');
  });

  test('going back from step 2 keeps the location and amount', async ({ newClaim }) => {
    const claim = buildClaim({ claimAmount: '250.75', incidentLocation: '5 Lake Road, Pune' });
    await newClaim.goto();
    await newClaim.completeStep1(claim);

    await newClaim.back.click();

    await expect(newClaim.incidentLocation).toHaveValue('5 Lake Road, Pune');
    await expect(newClaim.claimAmount).toHaveValue('250.75');
  });

  test('cancelling a claim that has progressed past step 1 asks before discarding it', async ({
    newClaim,
  }) => {
    const claim = buildClaim();
    await newClaim.goto();
    await newClaim.completeStep1(claim);

    await newClaim.cancel.click();
    await expect(newClaim.discardDialog).toBeVisible();

    await newClaim.keepEditing.click();
    await expect(newClaim.discardDialog).toBeHidden();
    await expect(newClaim.description).toBeVisible();
  });
});
