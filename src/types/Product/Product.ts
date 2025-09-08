import { CamelCasedPropertiesDeep } from 'type-fest';
export type AiPurchasableGroupTypes =
  | 'CANDLE'
  | 'CHOCOLATE'
  | 'CROWN'
  | 'NOTEBOOK'
  | 'TEA'
  | 'THUGLIFE_SPECS'
  | 'TISSUE_BOX'
  | 'ROSE'
  | 'AI_MESSAGE';
export type NormalPurchasableGroupTypes =
  | 'COMPLIMENT'
  | 'READ_RECEIPT'
  | 'SUBSCRIPTION'
  | 'SUPERLIKE'
  | 'SHORTCUT_PROFILE'
  | 'REMATCH'
  | 'TWO_X_MEMES';
export type PurchasableGroupTypes =
  | NormalPurchasableGroupTypes
  | AiPurchasableGroupTypes;
export interface CardMetaItemRaw {
  item_desc_url: string;
  footer_text: string;
  title_desc: string;
}

export interface ProductsRaw {
  google_playstore: StoreRaw;
  apple_appstore: StoreRaw;
  free_premium: StoreRaw;
  card_meta: {
    subscription?: ProductCardMetaRaw;
    superlike?: ProductCardMetaRaw;
    compliment?: ProductCardMetaRaw;
    two_x_memes?: ProductCardMetaRaw;
    read_receipt?: ProductCardMetaRaw;
    shortcut_profile?: ProductCardMetaRaw;
  };
}
export type ProductCardMetaRaw = {
  item_desc_url: string;
};
export interface OfferProductsRaw {
  google_playstore: StoreRaw;
  apple_appstore: StoreRaw;
  card_meta: {
    compliment?: CardMetaItemRaw;
    superlike?: CardMetaItemRaw;
    subscription?: CardMetaItemRaw;
    two_x_memes?: CardMetaItemRaw;
    read_receipt?: CardMetaItemRaw;
    shortcut_profile?: CardMetaItemRaw;
  };
}

export interface StoreRaw {
  consumable: SKURaw[];
  subscription: SKURaw[];
}
export enum VisibleOn {
  CUPID_AI = 'CUPID_AI',
  RANT_AI = 'RANT_AI',
  ROAST_AI = 'ROAST_AI',
  PURCHASE_SCREEN = 'PURCHASE_SCREEN',
}
export enum OfferVisibleOn {
  MATCH_REC = 'MATCH_REC',
  MEME_SWIPE = 'MEME_SWIPE',
  PURCHASE_SCREEN = 'PURCHASE_SCREEN',
}
export interface SKURaw {
  sku_id: string;
  type: 'CONSUMABLE' | 'NON_CONSUMABLE' | 'SUBSCRIPTION';
  available_on: string;
  group_type: PurchasableGroupTypes;
  visible_on: VisibleOn[];
  baseplans: BaseplanRaw[];
  subscription_group_identifier?: string; // subscription only
  card_meta?: {
    text: string;
    icon_url: string;
  };
}

export interface BaseplanRaw {
  id: string;
  validity_type: string;
  validity_count?: number;
  selectedOfferId?: string;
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
  item_desc_url?: string;
  offers: BaseplanOfferRaw[];
}

export interface ItemRaw {
  item_limit_type: string;
  item_limit: number;
  name: Omit<PurchasableGroupTypes, 'SUBSCRIPTION'>;
}

export type BaseplanOfferRaw = {
  id: string;
  visible_on: OfferVisibleOn[];
  desc_url: string;
  price: number;
  price_before_discount: number;
  discount_percentage: number;
  price_per_unit: number;
  price_per_unit_before_discount: number;
};

export type Products = CamelCasedPropertiesDeep<ProductsRaw>;
export type OfferProducts = CamelCasedPropertiesDeep<OfferProductsRaw> & {
  hasOffers: boolean;
};
export type Baseplan = CamelCasedPropertiesDeep<BaseplanRaw>;
export type BaseplanOffer = CamelCasedPropertiesDeep<BaseplanOfferRaw>;
export type SKU = CamelCasedPropertiesDeep<SKURaw>;
export type CardMetaItem = CamelCasedPropertiesDeep<CardMetaItemRaw>;
export type ProductCardMeta = CamelCasedPropertiesDeep<ProductCardMetaRaw>;
export type SKUGrouped = {
  [key in PurchasableGroupTypes]: SKU[];
};
