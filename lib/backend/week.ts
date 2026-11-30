export function addIsoDays(iso: string, days: number) {
  const match = iso.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (!match) {
    return iso.slice(0, 10);
  }
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Monday of the calendar week that contains this YYYY-MM-DD date. */
export function mondayOf(isoDate: string) {
  const match = isoDate.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (!match) {
    return isoDate.slice(0, 10);
  }
  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])),
  );
  const weekday = date.getUTCDay();
  const diff = weekday === 0 ? 6 : weekday - 1;
  date.setUTCDate(date.getUTCDate() - diff);
  return date.toISOString().slice(0, 10);
}
