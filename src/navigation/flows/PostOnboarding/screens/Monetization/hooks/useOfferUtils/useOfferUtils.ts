import { Baseplan } from '@types';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FetchOffersProps, Props } from './types';
import {
  useFetchOfferProducts,
  useFetchProducts,
  useOfferSignatureMutation,
  useUserDetailsQuery,
} from '@hooks';
import { getPurchaseButtonLabel, sortPlansByPopularity } from '../../utils';
import transformOfferbaseplan from '../../../PremiumDiscount/utils';
import { OfferSignatureResponse } from '@api/v1/iap/types';
import { Platform } from 'react-native';

const useOfferUtils = ({
  parentScreen,
  groupType,
  setButtonLabel,
  setSelectedBasePlan,
}: Props) => {
  const { data } = useFetchProducts();
  const { data: offerProducts } = useFetchOfferProducts({});
  const { data: userUuid = '' } = useUserDetailsQuery({
    select: (data) => data.userUuid,
  });
  const { mutateAsync } = useOfferSignatureMutation({});
  const firstTimeRef = useRef(true);

  const [offerSignatures, setOfferSignatures] =
    useState<OfferSignatureResponse['data']['signatureDetails']>();

  const subscriptionBaseplans: Baseplan[] = useMemo(() => {
    if (!data || !offerProducts) return [];
    if (!(groupType in data.data)) return [];
    const skus = sortPlansByPopularity(data.data[groupType]);
    const offerSkus = sortPlansByPopularity(offerProducts.data[groupType]);
    const baseplans: Baseplan[] = [];

    const setPopularPlan = (plan: Baseplan) => {
      setSelectedBasePlan(plan);
      const { label } = getPurchaseButtonLabel(plan, false, groupType);
      setButtonLabel(label);
    };

    skus.forEach((sku) => {
      sku.baseplans.forEach((baseplan) => {
        const hasOffers = baseplan.offers.length > 0;

        if (hasOffers) {
          const planCopies = transformOfferbaseplan(baseplan, parentScreen);
          baseplans.push(...planCopies);
          // The below logic should ideally be in a useEffect but since we know this is only called once, it's fine here
          if (baseplan.isPopular) {
            setPopularPlan(baseplan);
          }
        }
      });
    });

    for (const sku of offerSkus) {
      for (const plan of sku.baseplans) {
        if (plan.validityType === 'LIFETIME') {
          baseplans.push(plan);
          if (plan.isPopular) {
            setPopularPlan(plan);
          }
          break;
        }
      }
    }

    return baseplans;
  }, [
    data,
    groupType,
    offerProducts,
    parentScreen,
    setButtonLabel,
    setSelectedBasePlan,
  ]);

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
    if (
      firstTimeRef.current &&
      Platform.OS === 'ios' &&
      subscriptionBaseplans.length > 0
    ) {
      fetchOffers({ baseplans: subscriptionBaseplans });
      firstTimeRef.current = false;
    }
  }, [fetchOffers, subscriptionBaseplans]);

  return { subscriptionBaseplans, offerSignatures };
};

export default useOfferUtils;
