import { Baseplan, SKU } from '@types';

export type Props = {
  sku: SKU[];
  setHeight: (height: number) => void;
  setButtonLabel: (plan: Baseplan, label: string, sku: SKU) => void;
  presentInviteSheet: () => void;
  selectedState: {
    id: string;
    label: string;
    sku: SKU;
  }[];
};
