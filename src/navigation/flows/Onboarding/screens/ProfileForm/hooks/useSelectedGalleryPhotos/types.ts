export type TransformedData =
  | { url: string }
  | { urlPromise: Promise<string>; localPath: string };
