import { expect, type Locator, type Page } from '@playwright/test';
import { shortId } from '../support/claim-data';

/** The admin "all claims" screen, where statuses are changed. */
export class AdminClaimsPage {
  readonly claimCount: Locator;
  readonly confirmationDialog: Locator;

  constructor(private readonly page: Page) {
    this.claimCount = page.getByText(/\d+ claims?/);
    this.confirmationDialog = page.getByRole('dialog');
  }

  async goto(): Promise<void> {
    await this.page.goto('/admin/claims');
  }

  rowFor(claimId: string): Locator {
    return this.page.getByRole('row').filter({ hasText: shortId(claimId) });
  }

  /**
   * The status dropdown for a claim. Scoped to the table row because the page also
   * renders every claim as a card for narrow screens, with the same test id.
   */
  statusSelect(claimId: string): Locator {
    return this.rowFor(claimId).getByTestId(`status-select-${shortId(claimId)}`);
  }

  /** The statuses the dropdown offers for a claim, in display order. */
  async availableTransitions(claimId: string): Promise<string[]> {
    const select = this.statusSelect(claimId);
    await expect(select).toBeVisible(); // allTextContents() does not wait for the row to load
    return select.locator('option:not([disabled])').allTextContents();
  }

  /** Picks a new status in the dropdown. The confirmation dialog then opens. */
  async chooseStatus(claimId: string, statusLabel: string): Promise<void> {
    await this.statusSelect(claimId).selectOption({ label: statusLabel });
    await expect(this.confirmationDialog).toBeVisible();
  }

  async confirmChange(): Promise<void> {
    await this.confirmationDialog.getByRole('button', { name: 'Confirm', exact: true }).click();
  }

  async cancelChange(): Promise<void> {
    await this.confirmationDialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  }

  /** Changes a claim's status and waits for the success message. */
  async changeStatus(claimId: string, statusLabel: string): Promise<void> {
    await this.chooseStatus(claimId, statusLabel);
    await this.confirmChange();
    await expect(this.page.getByText(`Claim status updated to ${statusLabel}`)).toBeVisible();
  }
}
