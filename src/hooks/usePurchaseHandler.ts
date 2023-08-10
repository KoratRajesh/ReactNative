import { SKU } from '@types';
import { useCallback, useEffect, useState } from 'react';
import { EmitterSubscription, Platform } from 'react-native';
import {
  ProductPurchase,
  PurchaseError,
  SubscriptionAndroid,
  SubscriptionPurchase,
  flushFailedPurchasesCachedAsPendingAndroid,
  getSubscriptions,
  purchaseErrorListener,
  purchaseUpdatedListener,
  useIAP,
} from 'react-native-iap';
import * as Crypto from 'expo-crypto';
import { useVerifyPurchaseAppStoreMutation } from './iap';
import { useUserDetailsQuery } from './userDetails';

type SelectedPlan = {
  id: string;
  label: string;
  sku: SKU;
  isDisabled: boolean;
};

const usePurchaseHandler = (
  selectedPlan: SelectedPlan,
  openSuccessModal: () => void
) => {
  const { finishTransaction, requestPurchase, requestSubscription } = useIAP();
  const { mutateAsync } = useVerifyPurchaseAppStoreMutation({
    onSuccess: () => {
      console.log('purchase verified');
      openSuccessModal();
    },
  });
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });

  const [loading, setLoading] = useState(false);

  const verifyPurchase = useCallback(
    async (purchase: SubscriptionPurchase | ProductPurchase) => {
      console.log('reached verify purchase');
      const response = await mutateAsync({
        payload: {
          product_details: {
            base_plan_identifier: selectedPlan.id,
            product_sku_id: selectedPlan.sku.skuId,
            product_type: selectedPlan.sku.type,
          },
          transaction_details: {
            product_id: purchase.productId,
            transaction_date: purchase.transactionDate,
            transaction_id: purchase.transactionId,
          },
        },
      });
      return response;
    },
    [mutateAsync, selectedPlan]
  );
  const handlePayment = useCallback(
    async (purchase: SubscriptionPurchase | ProductPurchase) => {
      console.log('reached handle payment, txn id -> ', purchase.transactionId);
      const receipt = purchase.transactionReceipt;
      if (receipt) {
        const response = await verifyPurchase(purchase);
        if (response.success) {
          try {
            await finishTransaction({
              purchase,
              isConsumable: true,
            });

            setLoading(false);
          } catch (e) {
            console.log('finish transaction error', e);
            setLoading(false);
          }
        }
        console.log('receipt', receipt[1]);
      }
    },
    [finishTransaction, verifyPurchase]
  );
  const handlePaymentError = (error: PurchaseError) => {
    setLoading(false);
    console.log(error);
  };

  useEffect(() => {
    console.log('reached use effect');
    let purchaseSubscription = null as EmitterSubscription | null;
    let purchaseErrorSubscription = null as EmitterSubscription | null;

    if (Platform.OS === 'android') {
      flushFailedPurchasesCachedAsPendingAndroid()
        .catch((e) => {
          console.log('flushing error', e);
        })
        .then(() => {
          purchaseSubscription = purchaseUpdatedListener((purchase) =>
            handlePayment(purchase)
          );
          purchaseErrorSubscription = purchaseErrorListener((error) =>
            handlePaymentError(error)
          );
        });
    } else {
      // TODO: implement for ios
      purchaseSubscription = purchaseUpdatedListener((purchase) =>
        handlePayment(purchase)
      );
      purchaseErrorSubscription = purchaseErrorListener((error) =>
        handlePaymentError(error)
      );
    }

    return () => {
      purchaseSubscription?.remove();
      purchaseErrorSubscription?.remove();
    };
  }, [handlePayment]);

  const initiatePurchase = (skuId: string) => {
    setLoading(true);
    console.log('reached initiate purchase');
    const itemSkus = Platform.OS === 'ios' ? { sku: skuId } : { skus: [skuId] };
    // const uuid = Crypto.randomUUID();
    // requestPurchase({ appAccountToken: uuid, ...itemSkus });
    requestPurchase(itemSkus);
  };

  const initiateSubscription = async (skuId: string, basePlanId: string) => {
    setLoading(true);
    console.log('reached initiate subscription');
    const subscriptions = await getSubscriptions({ skus: [skuId] });
    if (Platform.OS === 'android') {
      const subscription = subscriptions[0] as SubscriptionAndroid;
      const offerToken = subscription.subscriptionOfferDetails.filter(
        (item) => item.basePlanId === basePlanId
      )[0].offerToken;
      requestSubscription({
        sku: skuId,
        subscriptionOffers: [{ offerToken, sku: skuId }],
        obfuscatedAccountIdAndroid: `1234`, // device key
        obfuscatedProfileIdAndroid: userId?.toString(),
      });
    } else if (Platform.OS === 'ios') {
      console.log({ userId });
      const uuid = Crypto.randomUUID();
      console.log(uuid);
      await requestSubscription({
        sku: skuId,
        // appAccountToken: uuid,
      });
    }
  };
  return { initiatePurchase, initiateSubscription, loading };
};

export default usePurchaseHandler;
