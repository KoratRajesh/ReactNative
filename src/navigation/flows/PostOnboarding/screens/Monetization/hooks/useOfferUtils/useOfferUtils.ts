import { useCallback, useEffect, useMemo, useState } from 'react';
import { FetchOffersProps, Props } from './types';
import {
  useFetchSingleFlowProducts,
  useOfferSignatureMutation,
  useUserDetailsQuery,
} from '@hooks';
import { OfferSignatureResponse } from '@api/v1/iap/types';
import { Platform } from 'react-native';
import {
  FlowScreenProductsResponse,
  ProductDetails,
} from '@api/v1/products/types';

const useOfferUtils = ({ flowName }: Props) => {
  const { data: products } = useFetchSingleFlowProducts({ flowName });
  const purchaseProducts: FlowScreenProductsResponse[] = useMemo(() => {
    return products?.data?.flowDetails?.[flowName] ?? [];
  }, [flowName, products]);

  const { data: userUuid = '' } = useUserDetailsQuery({
    select: (data) => data.userUuid,
  });
  const { mutateAsync } = useOfferSignatureMutation({});

  const [offerSignatures, setOfferSignatures] =
    useState<OfferSignatureResponse['data']['signatureDetails']>();

  const subscriptionBaseplans = useMemo<ProductDetails[]>(() => {
    return purchaseProducts.flatMap((screen) =>
      screen.productDetails.filter(
        (bp) =>
          bp.isOffer &&
          bp.offerType === 'PROMOTIONAL' &&
          bp.type === 'SUBSCRIPTION'
      )
    );
  }, [purchaseProducts]);

  const fetchOffers = useCallback(
    async ({ baseplans }: FetchOffersProps) => {
      if (!baseplans.length) return;
      const { data } = await mutateAsync({
        offer_details: baseplans.map((item) => ({
          app_account_token: userUuid,
          offer_identifier: item.offerIdentifier,
          product_sku_id: item.productSkuId,
        })),
      });
      setOfferSignatures(data.data.signatureDetails);
    },
    [mutateAsync, userUuid]
  );

  useEffect(() => {
    if (Platform.OS === 'ios' && subscriptionBaseplans.length > 0) {
      fetchOffers({ baseplans: subscriptionBaseplans });
    }
  }, [fetchOffers, subscriptionBaseplans]);

  return {
    offerSignatures,
  };
};

export default useOfferUtils;
