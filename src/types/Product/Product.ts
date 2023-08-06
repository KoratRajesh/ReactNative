interface ItemRaw {
  item_limit_type: string | null;
  item_limit: number | null;
  name: 'COMPLIMENT' | 'SUPERLIKE' | '2X_MEMES';
}

interface Item {
  itemLimitType: string | null;
  itemLimit: number | null;
  name: 'COMPLIMENT' | 'SUPERLIKE' | '2X_MEMES';
}

interface BasePlanRaw {
  id: string;
  validity_type: string | null;
  validity_count: number | null;
  price: number;
  price_before_discount: number;
  discount_percentage: number;
  is_popular: boolean;
  items: ItemRaw[];
}

interface BasePlan {
  id: string;
  validityType: string | null;
  validityCount: number | null;
  price: number;
  priceBeforeDiscount: number;
  discountPercentage: number;
  isPopular: boolean;
  items: Item[];
}

interface SKURaw {
  sku_id: string;
  type: 'CONSUMABLE' | 'NON_CONSUMABLE' | 'SUBSCRIPTION';
  baseplans: BasePlanRaw[];
}

interface SKU {
  sku_id: string;
  type: 'CONSUMABLE' | 'NON_CONSUMABLE' | 'SUBSCRIPTION';
  baseplans: BasePlan[];
}

interface ProductDataRaw {
  playstore: {
    compliments: SKURaw[];
    superlikes: SKURaw[];
    '2x_memes': SKURaw[];
    subscriptions: SKURaw[];
  };
  appstore: {
    compliments: SKURaw[];
    superlikes: SKURaw[];
    '2x_memes': SKURaw[];
    subscriptions: SKURaw[];
  };
}

interface ProductData {
  playstore: {
    compliments: SKU[];
    superlikes: SKU[];
    '2xMemes': SKU[];
    subscriptions: SKU[];
  };
  appstore: {
    compliments: SKU[];
    superlikes: SKU[];
    '2xMemes': SKU[];
    subscriptions: SKU[];
  };
}

export {
  ProductDataRaw,
  ProductData,
  BasePlan,
  BasePlanRaw,
  SKU,
  SKURaw,
  Item,
  ItemRaw,
};
