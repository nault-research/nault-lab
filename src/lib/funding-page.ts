/** Whether the Funding & acknowledgements page has anything on it yet. */
import { getFunding } from './content';
import { templateMode } from './site';
import * as page from '../data/pages/funding.md';

const ackBody = ((page as { rawContent?: () => string }).rawContent?.() ?? '').trim();

export async function showFundingPage(): Promise<boolean> {
  if (templateMode) return true;
  const grants = await getFunding();
  return grants.length > 0 || ackBody.length > 0;
}
export const hasAcknowledgements = ackBody.length > 0;
