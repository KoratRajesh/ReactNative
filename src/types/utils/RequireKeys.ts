/**
 * Credits: {@link https://stackoverflow.com/a/66680470}
 */
declare global {
  type RequireKeys<T extends object, K extends keyof T> = Required<Pick<T, K>> &
    Omit<T, K> extends infer O
    ? { [P in keyof O]: O[P] }
    : never;
}

export {};
