import { ProductsRaw } from '@types';

export type FetchProductsPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
};

export type FetchProductsResponse = {
  success: boolean;
  data: ProductsRaw;
};
