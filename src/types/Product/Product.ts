import { CamelCasedPropertiesDeep } from 'type-fest';
type GroupTypes = 'COMPLIMENT' | 'SUPERLIKE' | 'TWO_X_MEMES' | 'SUBSCRIPTION';
export interface ProductsRaw {
  google_playstore: StoreRaw;
  apple_appstore: StoreRaw;
  free_premium: StoreRaw;
}

export interface StoreRaw {
  consumable: SKURaw[];
  subscription: SKURaw[];
}

export interface SKURaw {
  sku_id: string;
  type: 'CONSUMABLE' | 'NON_CONSUMABLE' | 'SUBSCRIPTION';
  available_on: string;
  group_type: 'COMPLIMENT' | 'SUPERLIKE' | 'TWO_X_MEMES' | 'SUBSCRIPTION';
  baseplans: BaseplanRaw[];
  card_meta?: {
    text: string;
    icon_url: string;
  };
}

export interface BaseplanRaw {
  id: string;
  validity_type: string;
  validity_count?: number;
  price: number;
  price_per_unit?: number;
  price_per_unit_before_discount?: number;
  price_before_discount: number;
  discount_percentage?: number;
  is_popular: boolean;
  items: ItemRaw[];
  sku_id: string;
  label: string;
  is_disabled: boolean;
  price_per_unit_suffix?: string;
}

export interface ItemRaw {
  item_limit_type: string;
  item_limit: number;
  name: 'COMPLIMENT' | 'SUPERLIKE' | 'TWO_X_MEMES';
}

export type Products = CamelCasedPropertiesDeep<ProductsRaw>;
export type Baseplan = CamelCasedPropertiesDeep<BaseplanRaw>;
export type SKU = CamelCasedPropertiesDeep<SKURaw>;

export type SKUGrouped = {
  [key in GroupTypes]: SKU[];
};
