/**
 * Names for computer opponents: real Sri Lankan Sinhala, Tamil and Muslim names, plus Western ones.
 * Every game draws fresh at random; names from the last few games are avoided so
 * the same opponent does not keep coming back.
 */
export const NAME_POOL = {
  sinhala: [
    'Kasun', 'Nuwan', 'Tharindu', 'Chamara', 'Isuru', 'Lahiru', 'Sanjaya', 'Dulaj', 'Ravindu', 'Supun',
    'Dilani', 'Sanduni', 'Nadeesha', 'Ishara', 'Hiruni', 'Tharushi', 'Chathurika', 'Malsha', 'Sewwandi', 'Nethmi',
  ],
  tamil: [
    'Arjun', 'Karthik', 'Senthil', 'Kavin', 'Ragavan', 'Thanushan', 'Vimal', 'Prakash', 'Niroshan', 'Sajeevan',
    'Kavitha', 'Meena', 'Lakshmi', 'Tharshini', 'Sangeetha', 'Divya', 'Nivetha', 'Abinaya', 'Keerthana', 'Janani',
  ],
  muslim: [
    'Rizwan', 'Imran', 'Asif', 'Fazil', 'Nazeer', 'Ameen', 'Rifkan', 'Hisham', 'Ilham', 'Sajith',
    'Fathima', 'Ayesha', 'Zainab', 'Shifana', 'Rizna', 'Hafsa', 'Safiya', 'Nusra', 'Aaliya', 'Mariyam',
  ],
  western: [
    'Daniel', 'James', 'Lucas', 'Oliver', 'Ethan', 'Ryan', 'Noah', 'Adam', 'Leo', 'Max',
    'Emma', 'Sophia', 'Olivia', 'Grace', 'Chloe', 'Hannah', 'Mia', 'Ella', 'Lily', 'Zoe',
  ],
} as const;

export const ALL_NAMES: readonly string[] = Object.values(NAME_POOL).flat();

/**
 * Draws `count` different names at random. Names in `avoid` (the player's own name,
 * recent opponents) are skipped while enough others remain.
 */
export function pickNames(count: number, avoid: readonly string[] = [], rand: () => number = Math.random): string[] {
  const skip = new Set(avoid.map((n) => n.trim().toLowerCase()));
  let pool = ALL_NAMES.filter((n) => !skip.has(n.toLowerCase()));
  if (pool.length < count) pool = [...ALL_NAMES];
  const out: string[] = [];
  const left = [...pool];
  while (out.length < count && left.length) {
    const i = Math.floor(rand() * left.length);
    out.push(left[i]);
    left[i] = left[left.length - 1];
    left.pop();
  }
  return out;
}
