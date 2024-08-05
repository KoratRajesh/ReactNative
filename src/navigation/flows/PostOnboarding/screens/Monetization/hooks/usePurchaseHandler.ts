import { useCallback, useEffect, useRef, useState } from 'react';
import { EmitterSubscription, Platform } from 'react-native';
import {
  ErrorCode,
  ProductPurchase,
  PurchaseError,
  SubscriptionAndroid,
  SubscriptionPurchase,
  // flushFailedPurchasesCachedAsPendingAndroid,
  getSubscriptions,
  purchaseErrorListener,
  purchaseUpdatedListener,
  useIAP,
} from 'react-native-iap';

import { getDeviceKey } from '@utils';
import { logMessage } from '@embrace-io/react-native';
import {
  useFetchOfferProducts,
  useFetchProducts,
  useFinishTransactionMutation,
  useUserDetailsQuery,
  useVerifyPurchaseAppStoreMutation,
  useVerifyPurchasePlayStoreMutation,
} from '@hooks';

type SelectedPlan = {
  baseplanId: string;
  skuId: string;
  skuType: string;
};

const errorMessages: Record<ErrorCode, string> = {
  [ErrorCode.E_UNKNOWN]: 'Oops! Something went wrong. Please try again later.',
  [ErrorCode.E_USER_CANCELLED]: 'Payment cancelled. No charges were made.',
  [ErrorCode.E_USER_ERROR]:
    'There is a problem with your payment method. Please check your settings and try again.',
  [ErrorCode.E_ITEM_UNAVAILABLE]:
    'The item you requested is not available for purchase at this time.',
  [ErrorCode.E_REMOTE_ERROR]:
    'We are experiencing technical difficulties. Please try again later.',
  [ErrorCode.E_NETWORK_ERROR]:
    'There is a problem with your internet connection. Please check and try again.',
  [ErrorCode.E_SERVICE_ERROR]:
    'Oops! Something went wrong. Please try again later.',
  [ErrorCode.E_RECEIPT_FAILED]:
    'There was an issue verifying the payment. Please contact support.',
  [ErrorCode.E_RECEIPT_FINISHED_FAILED]:
    'There was an issue verifying the payment. Please contact support.',
  [ErrorCode.E_NOT_PREPARED]:
    'Oops! Something went wrong. Please try again later.',
  [ErrorCode.E_NOT_ENDED]:
    "Your transaction is currently being processed. We'll notify you about the status soon",
  [ErrorCode.E_ALREADY_OWNED]:
    'You have an existing purchase in progress or already have an active subscription. Please contact support.',
  [ErrorCode.E_DEVELOPER_ERROR]:
    'Oops! Something went wrong. Please try again later.',
  [ErrorCode.E_BILLING_RESPONSE_JSON_PARSE_ERROR]:
    'There was a problem processing your payment. Please try again later.',
  [ErrorCode.E_DEFERRED_PAYMENT]:
    "Your transaction is currently being processed. We'll notify you about the status soon",
  [ErrorCode.E_INTERRUPTED]: 'Payment interrupted. No charges were made.',
  [ErrorCode.E_IAP_NOT_AVAILABLE]:
    'In-app purchases are not available on your device.',
};

const usePurchaseHandler = (
  selectedPlan: SelectedPlan,
  flow: 'offer' | 'normal' | 'ai',
  onSuccess?: () => void,
  onError?: (error: string, pending: boolean, errorCode: string) => void
) => {
  const { finishTransaction, requestPurchase, requestSubscription } = useIAP();
  const { refetch: refetchProducts } = useFetchProducts({});
  const { refetch: refetchOfferProducts } = useFetchOfferProducts({});
  const [isAPendingPayment, setIsAPendingPayment] = useState(false);
  const transactionIdRef = useRef<string>();

  const { mutateAsync: playStoreMutation } = useVerifyPurchasePlayStoreMutation(
    {
      onSuccess: (data) => {
        const { status, text } = data;
        switch (status) {
          case 'PENDING':
            if (onError) {
              onError(text, true, 'PENDING_BACKEND');
              setIsAPendingPayment(true);
            }
            break;
          case 'CANCELLED':
          case 'INVALID':
            if (onError) {
              onError(text, false, 'INVALID_BACKEND');
            }
            break;
          case 'VERIFIED':
            if (onSuccess && !isAPendingPayment) {
              onSuccess();
            }
            break;
          default:
            break;
        }
        if (flow === 'normal') {
          refetchProducts();
        } else {
          refetchOfferProducts();
        }
      },
      onError: () => {
        if (onError) {
          onError(
            'There was an issue verifying the payment. Please contact support.',
            false,
            'INVALID_BACKEND_PLAYSTORE'
          );
        }
      },
    }
  );

  const { mutateAsync: appStoreMutation } = useVerifyPurchaseAppStoreMutation({
    onSuccess: (data) => {
      const { status, text } = data;
      switch (status) {
        case 'CANCELLED':
        case 'INVALID':
          if (onError) {
            onError(text, false, 'INVALID_BACKEND');
          }
          break;
        case 'PENDING':
          if (onError) {
            onError(text, true, 'PENDING_BACKEND');
          }
          break;
        case 'VERIFIED':
          if (onSuccess) {
            onSuccess();
          }
          break;
        default:
          break;
      }

      if (flow === 'normal') {
        refetchProducts();
      } else {
        refetchOfferProducts();
      }
    },
    onError: () => {
      if (onError) {
        onError(
          'There was an issue verifying the payment. Please contact support.',
          false,
          'INVALID_BACKEND_APPSTORE'
        );
      }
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
        base_plan_identifier: selectedPlan.baseplanId,
        product_sku_id: selectedPlan.skuId,
        product_type: selectedPlan.skuType,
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
      };
      if (Platform.OS === 'ios') {
        await appStoreMutation({
          payload: {
            product_details: productDetails,
            transaction_details: transactionDetails,
          },
        });
      } else {
        if (orderDetails && orderDetails.order_id) {
          await playStoreMutation({
            payload: {
              product_details: productDetails,
              order_details: orderDetails,
            },
          });
        }
      }
      if (Platform.OS === 'ios') {
        try {
          await finishTransaction({
            purchase,
            isConsumable: selectedPlan.skuType === 'CONSUMABLE',
          });
          if (onSuccess) {
            onSuccess();
          }
          finishTransactionMutation({ payload });
        } catch (e) {
          console.log('finish transaction error', e);
          if (onError) {
            onError(
              'There was an issue verifying the payment. Please contact support.',
              false,
              'FINISH_TRANSACTION_ERROR'
            );
          }
        }
      }
    },
    [
      appStoreMutation,
      finishTransaction,
      finishTransactionMutation,
      onError,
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
      if (purchase.transactionId === transactionIdRef.current) return;

      transactionIdRef.current = purchase.transactionId;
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
      if (onError) {
        onError(
          errorMessages[error.code || ErrorCode.E_UNKNOWN],
          error.code === ErrorCode.E_DEFERRED_PAYMENT ||
            error.code === ErrorCode.E_NOT_ENDED,
          error.code ?? ''
        );
      }
    },
    [onError]
  );

  const purchaseSubscriptionRef = useRef<EmitterSubscription | null>();
  const purchaseErrorSubscriptionRef = useRef<EmitterSubscription | null>();
  useEffect(() => {
    console.log('reached use effect purchase handler');

    if (Platform.OS === 'android') {
      // flushFailedPurchasesCachedAsPendingAndroid()
      //   .catch((e) => {
      //     console.log('flushing error', e);
      //   })
      //   .then(() => {
      purchaseSubscriptionRef.current = purchaseUpdatedListener((purchase) =>
        handlePayment(purchase)
      );
      purchaseErrorSubscriptionRef.current = purchaseErrorListener((error) =>
        handlePaymentError(error)
      );
      // });
    } else {
      if (flow === 'ai') return;
      // TODO: implement for ios
      purchaseSubscriptionRef.current = purchaseUpdatedListener((purchase) =>
        handlePayment(purchase)
      );
      purchaseErrorSubscriptionRef.current = purchaseErrorListener((error) =>
        handlePaymentError(error)
      );
    }
    return () => {
      if (purchaseSubscriptionRef.current) {
        purchaseSubscriptionRef.current.remove();
        purchaseSubscriptionRef.current = null;
      }
      if (purchaseErrorSubscriptionRef.current) {
        purchaseErrorSubscriptionRef.current.remove();
        purchaseErrorSubscriptionRef.current = null;
      }
    };
  }, [flow, handlePayment, handlePaymentError]);

  const initiatePurchase = async (skuId: string) => {
    console.log('reached initiate purchase', selectedPlan);
    const itemSkus = Platform.OS === 'ios' ? { sku: skuId } : { skus: [skuId] };
    const { deviceKey } = await getDeviceKey();
    if (Platform.OS === 'android') {
      await requestPurchase({
        ...itemSkus,
        obfuscatedAccountIdAndroid: deviceKey,
        obfuscatedProfileIdAndroid: userUuid,
      });
    } else if (Platform.OS === 'ios') {
      try {
        const purchase = await requestPurchase({
          appAccountToken: userUuid,
          ...itemSkus,
        });
        if (purchase && flow == 'ai') {
          handlePayment(purchase as ProductPurchase);
        }
      } catch (e) {
        handlePaymentError(e);
      }
    }
  };

  const initiateSubscription = async (skuId: string, basePlanId: string) => {
    console.log('reached initiate subscription');
    const { deviceKey } = await getDeviceKey();
    const subscriptions = await getSubscriptions({ skus: [skuId] });
    if (subscriptions.length === 0) {
      logMessage('No subscriptions found', 'warning');
      return;
    }
    console.log('subscriptions', subscriptions);
    if (Platform.OS === 'android') {
      const subscription = subscriptions[0] as SubscriptionAndroid;
      const offerToken = subscription.subscriptionOfferDetails.filter(
        (item) => item.basePlanId === basePlanId
      )[0].offerToken;
      console.log('offer token', offerToken, JSON.stringify(subscriptions));
      await requestSubscription({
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
