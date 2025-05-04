import { fetcher, getHeaders } from '@api/utils';
import {
  VerifyPurchaseResponse,
  VerifyPurchaseRevenueCatPayload,
} from './types';
import { transformAvailableItemsData } from '../products/utils';
const API_ORIGIN = 'https://vhagar.schmooze.tech';
const PATH_PREFIX = '/v1/iap';
export const verifyPurchaseRevenueCat = async ({
  authToken,
  payload,
  abortSignal,
}: VerifyPurchaseRevenueCatPayload) => {
  try {
    const data = await fetcher<VerifyPurchaseResponse>(
      `${PATH_PREFIX}/revenuecat/verify-purchase`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: getHeaders({ authToken }),
        signal: abortSignal,
      },
      API_ORIGIN
    );
    return {
      success: data.success,
      status: data.data.status,
      text: data.data.text,
      purchasedItemsDetails: transformAvailableItemsData(
        data.data.purchased_item_details
      ),
    };
  } catch (error) {
    throw new Error('RACE_CONDITION');
  }
};
