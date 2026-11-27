import type { Locator, Page } from '@playwright/test';
import { shortId } from '../support/claim-data';

/** The claimant's "My Claims" list. */
export class ClaimsListPage {
  readonly emptyStateHeading: Locator;
  /** The green "Live" dot in the header: the WebSocket is connected. */
  readonly liveConnection: Locator;

  constructor(private readonly page: Page) {
    this.emptyStateHeading = page.getByRole('heading', { name: 'No claims yet' });
    this.liveConnection = page.getByRole('status', { name: 'Connection status: Live' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/claims');
  }

  /** The table row for a claim, found by the short id the UI displays. */
  rowFor(claimId: string): Locator {
    return this.page.getByRole('row').filter({ hasText: shortId(claimId) });
  }
}
