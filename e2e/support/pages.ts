import { type Page } from '@playwright/test';

export interface AuditedPage {
  name: string;
  path: string;
  /** The heading that shows the page has rendered. */
  heading: string;
  /** Saves favorites before the page loads, so the pressed hearts (and the favorites list) are audited. */
  saved?: boolean;
  /** Cards (by name) that must be on screen before the page is audited, when they load after the heading. */
  settled?: string[];
}

/** One page of each type, with and without saved favorites: a pressed heart looks different. */
export const PAGES: AuditedPage[] = [
  { name: 'characters', path: '/', heading: 'Characters' },
  { name: 'locations', path: '/locations/', heading: 'Multiverse Locations' },
  { name: 'episodes', path: '/episodes/', heading: 'Episodes' },
  { name: 'a character', path: '/characters/1/', heading: 'Rick Sanchez' },
  { name: 'a location', path: '/locations/1/', heading: 'Earth (C-137)' },
  { name: 'an episode', path: '/episodes/1/', heading: 'Pilot' },
  { name: 'favorites (nothing saved)', path: '/favorites/', heading: 'Favorites' },
  { name: 'characters', path: '/', heading: 'Characters', saved: true },
  { name: 'locations', path: '/locations/', heading: 'Multiverse Locations', saved: true },
  { name: 'episodes', path: '/episodes/', heading: 'Episodes', saved: true },
  { name: 'a character', path: '/characters/1/', heading: 'Rick Sanchez', saved: true },
  { name: 'a location', path: '/locations/1/', heading: 'Earth (C-137)', saved: true },
  { name: 'an episode', path: '/episodes/1/', heading: 'Pilot', saved: true },
  { name: 'favorites', path: '/favorites/', heading: 'Favorites', saved: true },
  {
    name: 'a shared list of favorites',
    path: '/favorites/?character=1,2&location=1,3&episode=1,2',
    heading: 'Favorites',
    saved: true,
    settled: ['Rick Sanchez', 'Earth (C-137)', 'Pilot'],
  },
];

const SAVED_FAVORITES = { character: [1, 2], location: [1, 3], episode: [1, 2] };

/** Stores favorites before the next page load. */
export async function saveFavorites(page: Page) {
  await page.addInitScript(
    favorites => localStorage.setItem('favorites', JSON.stringify(favorites)),
    SAVED_FAVORITES,
  );
}

/** The title of an audit of `page`, e.g. "a character page with saved favorites ...". */
export function auditTitle({ name, saved }: AuditedPage, what: string) {
  return `${name} page ${saved ? 'with saved favorites ' : ''}${what}`;
}
