import { expect, type Locator, type Page } from '@playwright/test';
import type { ClaimInput } from '../support/claim-data';

const CLAIM_ID_IN_TOAST = /Claim ID: ([0-9a-f-]{36})/i;

/** The three-step "Submit New Claim" wizard. */
export class NewClaimPage {
  // Step 1: incident details
  readonly incidentDate: Locator;
  readonly incidentLocation: Locator;
  readonly claimAmount: Locator;
  // Step 2: description
  readonly description: Locator;
  readonly descriptionCounter: Locator;
  // Navigation
  readonly next: Locator;
  readonly back: Locator;
  readonly submitClaim: Locator;
  readonly cancel: Locator;
  // "Cancel Claim Submission?" confirmation
  readonly discardDialog: Locator;
  readonly keepEditing: Locator;

  constructor(private readonly page: Page) {
    this.incidentDate = page.getByLabel(/when did the incident occur/i);
    this.incidentLocation = page.getByLabel(/where did the incident occur/i);
    this.claimAmount = page.getByLabel(/claim amount/i);
    this.description = page.getByLabel(/describe what happened/i);
    this.descriptionCounter = page.locator('#description-counter');
    // exact: true matters. Without it, "Next" also matches the Next.js dev-tools
    // button ("Open Next.js Dev Tools") and Playwright reports a strict-mode violation.
    this.next = page.getByRole('button', { name: 'Next', exact: true });
    this.back = page.getByRole('button', { name: 'Back', exact: true });
    this.submitClaim = page.getByTestId('wizard-step-3').getByRole('button', { name: 'Submit Claim', exact: true });
    this.cancel = page.getByRole('button', { name: 'Cancel', exact: true });
    this.discardDialog = page.getByRole('dialog', { name: 'Cancel Claim Submission?' });
    this.keepEditing = page.getByRole('button', { name: 'Keep Editing', exact: true });
  }

  async goto(): Promise<void> {
    await this.page.goto('/claims/new');
  }

  async fillIncidentDetails(claim: ClaimInput): Promise<void> {
    await this.incidentDate.fill(claim.incidentDate);
    await this.incidentLocation.fill(claim.incidentLocation);
    await this.claimAmount.fill(claim.claimAmount);
  }

  async fillDescription(description: string): Promise<void> {
    await this.description.fill(description);
  }

  /** Fills step 1 and moves to step 2. */
  async completeStep1(claim: ClaimInput): Promise<void> {
    await this.fillIncidentDetails(claim);
    await this.next.click();
  }

  /** Fills step 2 and moves to the review step. */
  async completeStep2(description: string): Promise<void> {
    await this.fillDescription(description);
    await this.next.click();
  }

  /** Runs the whole wizard up to, but not including, the final submit. */
  async fillToReview(claim: ClaimInput): Promise<void> {
    await this.goto();
    await this.completeStep1(claim);
    await this.completeStep2(claim.description);
  }

  /** Submits a claim end to end and returns the new claim's id. */
  async submit(claim: ClaimInput): Promise<string> {
    await this.fillToReview(claim);
    await this.submitClaim.click();

    const toast = this.page.getByText(CLAIM_ID_IN_TOAST);
    await expect(toast).toBeVisible();
    const claimId = (await toast.textContent())?.match(CLAIM_ID_IN_TOAST)?.[1];
    if (!claimId) {
      throw new Error('Claim was submitted but no claim id was found in the success message');
    }
    return claimId;
  }

  /** A validation message shown under a field. */
  fieldError(message: string): Locator {
    return this.page.getByText(message);
  }
}
