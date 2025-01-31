import { Baseplan, PurchasableGroupTypes } from '@types';
import { useCallback, useEffect, useState } from 'react';
import { FetchOffersProps, Props } from './types';
import {
  useFetchOfferProducts,
  useFetchProducts,
  useOfferSignatureMutation,
  useUserDetailsQuery,
} from '@hooks';
import { sortPlansByPopularity } from '../../utils';
import transformOfferbaseplan from '../../../PremiumDiscount/utils';
import { OfferSignatureResponse } from '@api/v1/iap/types';
import { Platform } from 'react-native';

const useOfferUtils = ({ parentScreen }: Props) => {
  const { data } = useFetchProducts();
  const { data: offerProducts } = useFetchOfferProducts({});
  const { data: userUuid = '' } = useUserDetailsQuery({
    select: (data) => data.userUuid,
  });
  const { mutateAsync } = useOfferSignatureMutation({});

  const [offerSignatures, setOfferSignatures] =
    useState<OfferSignatureResponse['data']['signatureDetails']>();

  const getConsumableOfferBaseplans = useCallback(
    (groupType: PurchasableGroupTypes) => {
      if (!offerProducts || groupType === 'SUBSCRIPTION') return [];
      if (!(groupType in offerProducts.data)) return [];
      const skus = sortPlansByPopularity(offerProducts.data[groupType]);
      const baseplans = skus.flatMap((sku) => sku.baseplans);
      return baseplans;
    },
    [offerProducts]
  );

  const getSubscriptionOfferBaseplans = useCallback(
    (groupType: PurchasableGroupTypes, includeLifetime: boolean = true) => {
      if (!data || !offerProducts) return [];
      if (!(groupType in data.data)) return [];
      const skus = sortPlansByPopularity(data.data[groupType]);
      const offerSkus = sortPlansByPopularity(offerProducts.data[groupType]);
      const baseplans: Baseplan[] = [];

      skus.forEach((sku) => {
        sku.baseplans.forEach((baseplan) => {
          const hasOffers = baseplan.offers.length > 0;

          if (hasOffers) {
            const planCopies = transformOfferbaseplan(baseplan, parentScreen);
            baseplans.push(...planCopies);
          }
        });
      });

      if (includeLifetime) {
        for (const sku of offerSkus) {
          for (const plan of sku.baseplans) {
            if (plan.validityType === 'LIFETIME') {
              baseplans.push(plan);
              break;
            }
          }
        }
      }
      return baseplans;
    },
    [data, offerProducts, parentScreen]
  );

  const fetchOffers = useCallback(
    async ({ baseplans }: FetchOffersProps) => {
      const appToken = userUuid;
      const planMap = baseplans.map((item) => {
        const offers = item.offers;
        return offers.map((offer) => ({
          offerId: offer.id,
          productId: item.skuId,
        }));
      });
      const { data } = await mutateAsync({
        offer_details: planMap.flat().map((item) => ({
          app_account_token: appToken,
          offer_identifier: item.offerId,
          product_sku_id: item.productId,
        })),
      });
      setOfferSignatures(data.data.signatureDetails);
    },
    [mutateAsync, userUuid]
  );

  useEffect(() => {
    const subscriptionBaseplans = getSubscriptionOfferBaseplans('SUBSCRIPTION');
    if (Platform.OS === 'ios' && subscriptionBaseplans.length > 0) {
      fetchOffers({ baseplans: subscriptionBaseplans });
    }
  }, [fetchOffers, getSubscriptionOfferBaseplans]);

  return {
    getConsumableOfferBaseplans,
    getSubscriptionOfferBaseplans,
    offerSignatures,
  };
};

export default useOfferUtils;
