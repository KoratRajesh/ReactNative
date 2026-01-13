import { PurchasableGroupTypes } from './Product';

export enum ItemId {
  SUPERLIKE = 1,
  COMPLIMENT = 2,
  TWO_X_MEMES = 3,
  READ_RECEIPT = 4,
  THUGLIFE_SPECS = 5,
  CHOCOLATE = 6,
  CROWN = 7,
  TEA = 8,
  TISSUE_BOX = 9,
  NOTEBOOK = 10,
  CANDLE = 11,
  AI_MESSAGE = 12,
  ROSE = 13,
  SHORTCUT_PROFILE = 14,
  REMATCH = 15,
  POKE = 16,
  BOOST_PROFILE = 17,
  BOOST_PROFILE_1_DAY = 19,
  AI_BIO_ASSISTANT = 21,
  AI_PHOTO_PICKER = 22,
  AI_CALL_SECOND = 23,
  TRAVEL_PASS = 24,
  SY_ADVANCED_FILTER = 25,
  UNDO_SNOOZE = 26,
  INCOGNITO_MODE = 27,
  SY_UNLIMITED_LIKES = 28,
}

export const ItemNameMap: Record<ItemId, PurchasableGroupTypes> = {
  [ItemId.SUPERLIKE]: 'SUPERLIKE',
  [ItemId.COMPLIMENT]: 'COMPLIMENT',
  [ItemId.TWO_X_MEMES]: 'TWO_X_MEMES',
  [ItemId.READ_RECEIPT]: 'READ_RECEIPT',
  [ItemId.THUGLIFE_SPECS]: 'THUGLIFE_SPECS',
  [ItemId.CHOCOLATE]: 'CHOCOLATE',
  [ItemId.CROWN]: 'CROWN',
  [ItemId.TEA]: 'TEA',
  [ItemId.TISSUE_BOX]: 'TISSUE_BOX',
  [ItemId.NOTEBOOK]: 'NOTEBOOK',
  [ItemId.CANDLE]: 'CANDLE',
  [ItemId.AI_MESSAGE]: 'AI_MESSAGE',
  [ItemId.ROSE]: 'ROSE',
  [ItemId.SHORTCUT_PROFILE]: 'SHORTCUT_PROFILE',
  [ItemId.REMATCH]: 'REMATCH',
  [ItemId.POKE]: 'POKE',
  [ItemId.BOOST_PROFILE]: 'BOOST_PROFILE',
  [ItemId.BOOST_PROFILE_1_DAY]: 'BOOST_PROFILE_1_DAY',
  [ItemId.AI_BIO_ASSISTANT]: 'AI_PROFILE_ASSISTANT',
  [ItemId.AI_PHOTO_PICKER]: 'AI_PROFILE_ASSISTANT',
  [ItemId.AI_CALL_SECOND]: 'AI_CALL_SECOND',
  [ItemId.TRAVEL_PASS]: 'TRAVEL_PASS',
  [ItemId.UNDO_SNOOZE]: 'UNDO_SNOOZE',
  [ItemId.SY_ADVANCED_FILTER]: 'SY_ADVANCED_FILTER',
  [ItemId.INCOGNITO_MODE]: 'INCOGNITO_MODE',
  [ItemId.SY_UNLIMITED_LIKES]: 'SY_UNLIMITED_LIKES',
};

export const getItemIdByName = (itemName: string): ItemId | undefined => {
  if (itemName === 'SUPERVIBE' || itemName === 'SUPERLIKE') {
    return ItemId.SUPERLIKE;
  }
  if (itemName in ItemId) {
    return ItemId[itemName as keyof typeof ItemId] as unknown as ItemId;
  }
  return undefined;
};
