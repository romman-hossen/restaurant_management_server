// 12 means 12% more than before. Nothing before: there is nothing to compare.
export const growth = (before, now) =>
  before === 0 ? null : Math.round(((now - before) / before) * 100);
