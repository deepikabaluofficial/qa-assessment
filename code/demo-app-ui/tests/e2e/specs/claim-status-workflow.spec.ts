
import { expect, test } from '../fixtures';

/**
 * The claim lifecycle, driven by an admin:
 *   SUBMITTED -> UNDER_REVIEW | REJECTED
 *   UNDER_REVIEW -> APPROVED | REJECTED | SUBMITTED
 *   APPROVED | REJECTED -> CLOSED
 *   CLOSED -> (nothing)
 * Each test submits its own claim, so tests stay independent and can run in parallel.
 */
test.describe('Claim status workflow', () => {
  test('offers only Under Review and Rejected for a Submitted claim', async ({
    adminClaims,
    submittedClaimId,
  }) => {
    await adminClaims.goto();

    expect(await adminClaims.availableTransitions(submittedClaimId)).toEqual([
      'Under Review',
      'Rejected',
    ]);
  });

  test('an admin moves a claim to Under Review after confirming', async ({
    adminClaims,
    submittedClaimId,
  }) => {
    await adminClaims.goto();

    await adminClaims.changeStatus(submittedClaimId, 'Under Review');

    await expect(adminClaims.rowFor(submittedClaimId)).toContainText('Under Review');
  });

  test('a closed claim offers no further transitions', async ({
    adminClaims,
    submittedClaimId,
  }) => {
    await adminClaims.goto();

    await adminClaims.changeStatus(submittedClaimId, 'Rejected');
    await expect(adminClaims.rowFor(submittedClaimId)).toContainText('Rejected');
    await adminClaims.changeStatus(submittedClaimId, 'Closed');

    await expect(adminClaims.rowFor(submittedClaimId)).toContainText('Closed');
    await expect(adminClaims.statusSelect(submittedClaimId)).toHaveCount(0);
  });

  test('the new status is still there when the claimant reloads', async ({
    adminClaims,
    claimsList,
    claimantPage,
    submittedClaimId,
  }) => {
    await adminClaims.goto();
    await adminClaims.changeStatus(submittedClaimId, 'Under Review');

    await claimantPage.reload();

    await expect(claimsList.rowFor(submittedClaimId)).toContainText('Under Review');
  });
});
