// The character list lives at `/`. `/characters/` serves the same page (canonical URL: `/`) so that
// trimming a detail URL such as `/characters/1/` does not end on a 404 (a static export has no redirects).
export { default, metadata } from '../page';
