export const Genders = ['Male', 'Female', 'Non-Binary'] as const;
export type Gender = typeof Genders[number];
