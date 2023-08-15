import { useCallback, useEffect } from 'react';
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

import { SKU } from '@types';

import {
  useFinishTransactionMutation,
  useVerifyPurchaseAppStoreMutation,
  useVerifyPurchasePlayStoreMutation,
} from './iap';
import { useUserDetailsQuery } from './userDetails';
import { getDeviceKey } from '@utils';

type SelectedPlan = {
  id: string;
  label: string;
  sku: SKU;
  isDisabled: boolean;
};

const usePurchaseHandler = (
  selectedPlan: SelectedPlan,
  onSuccess?: () => void
) => {
  const { finishTransaction, requestPurchase, requestSubscription } = useIAP();

  const { mutateAsync: playStoreMutation } = useVerifyPurchasePlayStoreMutation(
    {
      onSuccess: () => {
        if (onSuccess) {
          onSuccess();
        }
      },
    }
  );

  const { mutateAsync: appStoreMutation } = useVerifyPurchaseAppStoreMutation({
    onSuccess: () => {
      if (onSuccess) {
        console.log('\nonsuccess\n');
        onSuccess();
      }
    },
    onError: (error, variables, context) => {
      console.log('error', error);
      console.log('variables', variables);
      console.log('context', context);
    },
  });
  const { mutateAsync: finishTransactionMutation } =
    useFinishTransactionMutation({});
  const { data: userUuid } = useUserDetailsQuery({
    select: (data) => data.userUuid,
  });

  const verifyPurchase = useCallback(
    async (purchase: SubscriptionPurchase | ProductPurchase) => {
      console.log('reached verify purchase', purchase.productId);
      const productDetails = {
        base_plan_identifier: selectedPlan.id,
        product_sku_id: selectedPlan.sku.skuId,
        product_type: selectedPlan.sku.type,
      };
      const transactionDetails = {
        product_id: purchase.productId,
        transaction_date: purchase.transactionDate,
        transaction_id: purchase.transactionId,
      };
      const orderDetails = {
        purchase_time: purchase.transactionDate,
        purchase_token: purchase.purchaseToken,
        order_id: purchase.transactionId,
      };
      const payload = {
        product_details: productDetails,
        transaction_details: transactionDetails,
        orderDetails,
      };
      if (Platform.OS === 'ios') {
        await appStoreMutation({
          payload: {
            product_details: productDetails,
            transaction_details: transactionDetails,
          },
        });
      } else {
        await playStoreMutation({
          payload: {
            product_details: productDetails,
            order_details: orderDetails,
          },
        });
      }
      if (Platform.OS === 'ios') {
        try {
          await finishTransaction({
            purchase,
            isConsumable: selectedPlan.sku.type === 'CONSUMABLE',
          });
          finishTransactionMutation({ payload });
        } catch (e) {
          console.log('finish transaction error', e);
          if (onSuccess) {
            onSuccess();
          }
        }
      }
    },
    [
      appStoreMutation,
      finishTransaction,
      finishTransactionMutation,
      onSuccess,
      playStoreMutation,
      selectedPlan,
    ]
  );

  const handlePayment = useCallback(
    async (purchase: SubscriptionPurchase | ProductPurchase) => {
      console.log(
        'reached handle payment, txn id -> \n',
        purchase.transactionId
      );
      const receipt = purchase.transactionReceipt;
      if (receipt) {
        await verifyPurchase(purchase);
        console.log('receipt', receipt[1]);
      }
    },
    [verifyPurchase]
  );
  const handlePaymentError = useCallback(
    (error: PurchaseError) => {
      if (onSuccess) {
        onSuccess();
      }
      console.log({ error: JSON.stringify(error) });
    },
    [onSuccess]
  );

  useEffect(() => {
    console.log('reached use effect\npayment');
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
  }, [handlePayment, handlePaymentError]);

  const initiatePurchase = (skuId: string) => {
    console.log('reached initiate purchase');
    const itemSkus = Platform.OS === 'ios' ? { sku: skuId } : { skus: [skuId] };
    // const uuid = Crypto.randomUUID();
    requestPurchase({ appAccountToken: userUuid, ...itemSkus });
    // requestPurchase(itemSkus);
  };

  const initiateSubscription = async (skuId: string, basePlanId: string) => {
    console.log('reached initiate subscription');
    const deviceKey = await getDeviceKey();
    const subscriptions = await getSubscriptions({ skus: [skuId] });
    if (Platform.OS === 'android') {
      const subscription = subscriptions[0] as SubscriptionAndroid;
      const offerToken = subscription.subscriptionOfferDetails.filter(
        (item) => item.basePlanId === basePlanId
      )[0].offerToken;
      requestSubscription({
        sku: skuId,
        subscriptionOffers: [{ offerToken, sku: skuId }],
        obfuscatedAccountIdAndroid: deviceKey,
        obfuscatedProfileIdAndroid: userUuid,
      });
    } else if (Platform.OS === 'ios') {
      await requestSubscription({
        sku: skuId,
        appAccountToken: userUuid,
      });
    }
  };
  return { initiatePurchase, initiateSubscription };
};

export default usePurchaseHandler;
