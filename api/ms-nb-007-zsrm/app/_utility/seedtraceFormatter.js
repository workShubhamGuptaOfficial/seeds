function formatYearRange(year) {
  const start = parseInt(year);
  const end = (start + 1).toString().slice(-2);
  return `${start}-${end}`;
}

function formatSeason(season, year) {
  const upperSeason = season.toUpperCase();
  return `${upperSeason} (${year})`;
}

module.exports = {
  formatYearRange,
  formatSeason
};