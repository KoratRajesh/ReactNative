import {
  FetchFlowProductsResponse,
  ProductDetails,
} from '@api/v1/products/types';
import { ShortcutFlowSourceName } from '@types';

export interface Props {
  source: ShortcutFlowSourceName;
  onTapClose: () => void;
  screenDetails?: FetchFlowProductsResponse;
}

export type PlanSectionProps = {
  baseplans: ProductDetails[];
  selectedPlan: ProductDetails | undefined;
  onClickPlan: (plan: ProductDetails, label: string) => void;
};
