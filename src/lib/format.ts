import { site } from '~/config/site';

/*
 * Dates in frontmatter (`date: 2026-11-14`) are parsed as UTC midnight.
 * Formatting in UTC keeps them from slipping a day in other time zones.
 */

const fmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(site.locale, { timeZone: 'UTC', ...opts });

const dayMonth = fmt({ month: 'short', day: 'numeric' });
const monthYear = fmt({ month: 'long', year: 'numeric' });
const monthOnly = fmt({ month: 'long' });
const full = fmt({ month: 'long', day: 'numeric', year: 'numeric' });

/** "Nov 14" */
export const formatDayMonth = (d: Date) => dayMonth.format(d);
/** "November 2026" */
export const formatMonthYear = (d: Date) => monthYear.format(d);
/** "November 14, 2026" */
export const formatFull = (d: Date) => full.format(d);
/** "2026-11-14" for <time datetime> */
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
/** "November" */
export const formatMonth = (d: Date) => monthOnly.format(d);
/** "2026" */
export const formatYear = (d: Date) => String(d.getUTCFullYear());
