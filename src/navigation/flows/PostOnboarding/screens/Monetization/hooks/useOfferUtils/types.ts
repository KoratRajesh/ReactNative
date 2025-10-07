import { ProductDetails } from '@api/v1/products/types';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';

export type FetchOffersProps = {
  baseplans: ProductDetails[];
};
export type Props = {
  flowName: ProductFlow;
};
