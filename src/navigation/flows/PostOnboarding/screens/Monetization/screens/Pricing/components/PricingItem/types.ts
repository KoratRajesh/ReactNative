import { Baseplan, SKU } from '@types';

export type Props = {
  sku: SKU[];
  setHeight: (height: number) => void;
  setButtonLabel: (plan: Baseplan, label: string) => void;
  selectedState: {
    id: string;
    label: string;
  }[];
};
