const PARTS = [
  ['a headline', (profile) => profile.headline],
  ['a summary', (profile) => profile.summary],
  ['a phone number', (profile) => profile.phone],
  ['your location', (profile) => profile.address],
  ['your rate', (profile) => profile.hourly_rate],
  ['a link to your work', (profile) => profile.linkedin_url || profile.github_url],
  ['your skills', (profile) => profile.skills?.length > 0],
  ['your CV', (profile) => profile.cv],
];

// How complete a profile is, and what to add next
export const profileCompletion = (profile) => {
  const missing = PARTS.filter(([, isDone]) => !isDone(profile)).map(([name]) => name);
  return { percent: Math.round(((PARTS.length - missing.length) / PARTS.length) * 100), missing };
};
