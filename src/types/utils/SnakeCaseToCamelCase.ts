/**
 * Credits: {@link https://stackoverflow.com/a/65642944/11736311}
 */
declare global {
  type SnakeToCamelCase<S extends string> = S extends `${infer T}_${infer U}`
    ? `${T}${Capitalize<SnakeToCamelCase<U>>}`
    : S;
}

export {};
