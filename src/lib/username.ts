// TikTok's username rules plus a profanity filter. The database repeats this check in
// public.username_problem, so change both patterns together.
const anywhere = /f+u+c+k|c+u+n+t|n+i+g{2,}(e+r|a)|b+i+t+c+h|w+h+o+r+e|f+a+g{2,}o+t|a+s{2,}h+o+l+e|d+i+l+d+o|b+l+o+w+j+o+b|p+u+s{2,}y|c+o+c+k+s+u+c+k/;
const words = /^(a+s{2,}(e+s+)?|a+r+s+e+|(b+u+l+l+)?s+h+i+t+(s+|y+|h+e+a+d+)?|(d+u+m+b+|j+a+c+k+)a+s{2,}|c+o+c+k+s*|c+u+m+(s+h+o+t+)?|d+i+c+k+(s+|h+e+a+d+)?|t+i+t+(s+|i+e+s+)|a+n+a+l+|a+n+u+s+|p+e+n+i+s+|v+a+g+i+n+a+|w+a+n+k+(e+r+)?|t+w+a+t+|s+l+u+t+(s+|y+)?|p+o+r+n+(o+|h+u+b+)?|f+a+g+s*|r+a+p+(e+|i+s+t+)|n+a+z+i+s*|h+i+t+l+e+r+|k+i+k+e+|s+p+i+c+|c+h+i+n+k+|g+o{2,}k+|c+o{2,}n+|t+r+a+n{2,}y+|r+e+t+a+r+d+(e+d+)?|f+u+k+|f+c+u*k+|j+i+z{2,}|p+i+s{2,}|b+a+s+t+a+r+d+|b+o{2,}b+s+|h+e+n+t+a+i+|k{3,}|n+u+d+e+s*)$/;
const leetMap: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b" };
const unleet = (value: string) => value.replace(/[0134578]/g, (digit) => leetMap[digit]);

const hasProfanity = (value: string) => {
  const joined = unleet(value).replace(/[^a-z]/g, "").replace("scunthorpe", "");
  const candidates = [
    joined,
    value.replace(/[^a-z]/g, ""),
    ...value.split(/[^a-z]+/),
    ...value.split(/[._]+/).filter((part) => /[a-z]/.test(part)).map(unleet),
  ];
  return anywhere.test(joined) || candidates.some((part) => words.test(part));
};

/** Why a username isn't allowed, or null when it is fine. */
export const usernameProblem = (raw: string): string | null => {
  const value = raw.trim().toLowerCase();
  if (!/^[a-z0-9._]*$/.test(value)) return "Usernames can only use letters, numbers, underscores and periods.";
  if (value.length < 2 || value.length > 24) return "Usernames must be 2 to 24 characters.";
  if (value.endsWith(".")) return "Usernames can't end with a period.";
  if (hasProfanity(value)) return "Usernames can't include profanity.";
  return null;
};
