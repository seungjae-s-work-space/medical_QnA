import { ARTICLE_SECTIONS } from './articleSections';

export const MEMBERSHIP_REQUIRED_PATHS = ['/news', ...Object.values(ARTICLE_SECTIONS).map(section => section.path)];

export function shouldShowMembershipPrompt(pathname, isLoggedIn) {
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';

  return !isLoggedIn && MEMBERSHIP_REQUIRED_PATHS.includes(normalizedPath);
}
