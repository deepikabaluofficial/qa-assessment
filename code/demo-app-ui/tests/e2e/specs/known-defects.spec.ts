import { buildClaim } from '../support/claim-data';
import { expect, test } from '../fixtures';

/**
 * Defects found by exploratory testing and code review.
 *
 * Each test states the CORRECT behaviour and is marked test.fail(): it is
 * expected to fail today, so the suite stays green while the defect stays
 * documented and executable. When a defect is fixed the test starts passing,
 * Playwright reports "expected to fail but passed", and the marker is removed.
 *
 * Caveat: test.fail() accepts ANY failure, so a broken environment would also
 * look like a "confirmed defect". To see the real failure message of each one,
 * run them as ordinary tests:
 *
 *   SHOW_DEFECT_DETAILS=1 npx playwright test known-defects --reporter=list
 */
const showDefectDetails = Boolean(process.env.SHOW_DEFECT_DETAILS);

/** Call first inside a test: expects it to fail unless details were requested. */
const markAsKnownDefect = (defectId: string): void => {
  test.fail(!showDefectDetails, `${defectId} is a known defect`);
};

test.describe('Known defects', () => {
  test(
    'DEF-01: a letter typed into the amount field gets an "invalid amount" message, not "required"',
    async ({ newClaim }) => {
      markAsKnownDefect('DEF-01');
      await newClaim.goto();
      await newClaim.claimAmount.click();
      // fill() refuses non-numeric text in a number input, so type the keys like a user.
      // "1" is valid, then "e" makes the browser report an empty value (scientific notation).
      await newClaim.claimAmount.pressSequentially('1e');

      // Actual: "Claim amount is required" (the number input yields NaN for "e").
      await expect(newClaim.fieldError('Claim amount is required')).toBeHidden();
    },
  );

  test(
    'DEF-02: the incident date is still there after going back from step 2',
    async ({ newClaim }) => {
      markAsKnownDefect('DEF-02');
      const claim = buildClaim();
      await newClaim.goto();
      await newClaim.completeStep1(claim);

      await newClaim.back.click();

      // Actual: the field is empty and shows the mm/dd/yyyy placeholder.
      await expect(newClaim.incidentDate).toHaveValue(claim.incidentDate);
    },
  );

  test(
    'DEF-05: cancelling warns before discarding details already typed on step 1',
    async ({ newClaim, claimantPage }) => {
      markAsKnownDefect('DEF-05');
      await newClaim.goto();
      await newClaim.fillIncidentDetails(buildClaim());

      await newClaim.cancel.click();

      // Actual: no warning. The wizard only counts data saved by "Next", so typed
      // step-1 details are thrown away silently and the user lands on /claims.
      await expect(newClaim.discardDialog).toBeVisible();
      await expect(claimantPage).toHaveURL(/\/claims\/new$/);
    },
  );
});
