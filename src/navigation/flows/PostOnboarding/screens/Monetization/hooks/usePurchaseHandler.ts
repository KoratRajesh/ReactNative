import { Alert, Platform } from 'react-native';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  ErrorCode,
  EventSubscription,
  ProductSubscriptionAndroid,
  Purchase,
  PurchaseError,
  SubscriptionOffer,
  SubscriptionProductReplacementParamsAndroid,
  fetchProducts,
  getAvailablePurchases,
  purchaseErrorListener,
  purchaseUpdatedListener,
  useIAP,
} from 'react-native-iap';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  useFetchInitData,
  useFetchSingleFlowProducts,
  useFinishTransactionMutation,
  useUserDetailsQuery,
  useVerifyPurchaseAppStoreMutation,
  useVerifyPurchasePlayStoreMutation,
} from '@hooks';

import { OfferSignature } from '@api/v1/iap/types';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { errorMessages } from './constants';
import { getDeviceKey } from '@utils';

type SelectedPlan = {
  baseplanId: string;
  skuId: string;
  skuType: string;
};

const usePurchaseHandler = (
  selectedPlan: SelectedPlan,
  flow: 'offer' | 'normal' | 'ai' | 'premium-discount',
  onSuccess?: () => void,
  onError?: (error: string, pending: boolean, errorCode: string) => void,
  source?: string
) => {
  const { finishTransaction, requestPurchase } = useIAP();
  const { refetch: refetchProducts } = useFetchSingleFlowProducts({
    flowName: ProductFlow.PurchaseFlow,
  });
  const { refetch: refetchTiersProducts } = useFetchSingleFlowProducts({
    flowName: ProductFlow.SubscriptionTiersFlow,
  });
  const { data: config } = useFetchInitData({
    select: (data) => data.showGooglePlayPaymentModal,
  });
  const [isAPendingPayment, setIsAPendingPayment] = useState(false);
  const transactionIdRef = useRef<string>('');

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
        if (flow === 'normal' || flow === 'offer') {
          refetchProducts();
          refetchTiersProducts();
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
        refetchTiersProducts();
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
  const selectedPlanRef = useRef(selectedPlan);
  useEffect(() => {
    selectedPlanRef.current = selectedPlan;
  }, [selectedPlan]);

  const verifyPurchase = useCallback(
    async (purchase: Purchase) => {
      const currentPlan = selectedPlanRef.current;
      console.log(
        'reached verify purchase',
        purchase.productId,
        JSON.stringify(currentPlan)
      );
      if (!currentPlan.skuId) {
        console.warn('Skipping verification: No skuId in current plan', {
          purchaseId: purchase.productId,
        });
        return;
      }
      if (purchase.productId !== currentPlan.skuId) {
        console.warn('Skipping verification: Product ID mismatch', {
          received: purchase.productId,
          expected: currentPlan.skuId,
        });
        return;
      }

      const productDetails = {
        base_plan_identifier: currentPlan.baseplanId,
        product_sku_id: currentPlan.skuId,
        product_type: currentPlan.skuType,
      };
      const transactionDetails = {
        product_id: purchase.productId,
        transaction_date: purchase.transactionDate,
        transaction_id: purchase.transactionId ?? undefined,
      };
      const orderDetails = {
        purchase_time: purchase.transactionDate,
        purchase_token: purchase.purchaseToken ?? undefined,
        order_id: purchase.transactionId ?? undefined,
      };
      const payload = {
        product_details: productDetails,
        transaction_details: transactionDetails,
      };
      if (Platform.OS === 'ios') {
        AnalyticsManager.logEvent({
          eventType: EventEnum.Purchase,
          eventName: 'Verify Called',
          properties: {
            source: source,
            product_sku_id: productDetails.product_sku_id,
            base_plan_identifier: productDetails.base_plan_identifier,
          },
        });
        await appStoreMutation({
          payload: {
            product_details: productDetails,
            transaction_details: transactionDetails,
            purchased_from: source,
          },
        });
      } else {
        if (orderDetails && orderDetails.order_id) {
          AnalyticsManager.logEvent({
            eventType: EventEnum.Purchase,
            eventName: 'Verify Called',
            properties: {
              source: source,
              product_sku_id: productDetails.product_sku_id,
              base_plan_identifier: productDetails.base_plan_identifier,
            },
          });
          await playStoreMutation({
            payload: {
              product_details: productDetails,
              order_details: orderDetails,
              purchased_from: source,
            },
          });
        }
      }
      if (Platform.OS === 'ios') {
        try {
          await finishTransaction({
            purchase,
            isConsumable: currentPlan.skuType === 'CONSUMABLE',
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
      source,
    ]
  );

  const handlePayment = useCallback(
    async (purchase: Purchase) => {
      console.log(
        'reached handle payment, txn id -> \n',
        purchase.transactionId
      );
      if (purchase.transactionId === transactionIdRef.current) return;

      transactionIdRef.current = purchase.transactionId || '';
      // In v14, transactionReceipt has been removed, use purchaseToken for validation
      const receipt = purchase.purchaseToken;
      if (receipt) {
        await verifyPurchase(purchase);
      }
    },
    [verifyPurchase]
  );
  const handlePaymentError = useCallback(
    (error: PurchaseError) => {
      console.log('>>error', error.message);
      if (onError) {
        onError(
          errorMessages[(error.code || ErrorCode.Unknown) as string],
          error.code === ErrorCode.DeferredPayment ||
            error.code === ErrorCode.NotEnded,
          error.code ?? ''
        );
      }
    },
    [onError]
  );

  const purchaseSubscriptionRef = useRef<EventSubscription | null>(null);
  const purchaseErrorSubscriptionRef = useRef<EventSubscription | null>(null);
  useEffect(() => {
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
      if (flow === 'ai' || flow == 'premium-discount') return;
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

  const initiatePurchase = async (skuId: string, offerId?: string) => {
    console.log('>>offerId', offerId);
    if (Platform.OS === 'android' && config) {
      Alert.alert(
        'Caution!',
        'UPI has high failure rate. Please try other payment methods',
        [{ text: '' }]
      );
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }

    const { deviceKey } = await getDeviceKey();
    const products = await fetchProducts({
      skus: [skuId],
      type: 'in-app',
    });
    const product = products?.[0];
    console.log('>>product', product);
    const offer = (product as ProductSubscriptionAndroid)?.discountOffers?.find(
      (item) => item.id === offerId ?? ''
    );
    console.log('>>offer', offer);
    if (Platform.OS === 'android') {
      try {
        await requestPurchase({
          type: 'in-app',
          request: {
            google: {
              skus: [skuId],
              obfuscatedAccountId: deviceKey,
              obfuscatedProfileId: userUuid,
              offerToken: offer?.offerTokenAndroid || undefined,
            },
          },
        });
      } catch (err) {
        console.log('===>', err);
        handlePaymentError(err);
      }
    } else if (Platform.OS === 'ios') {
      try {
        const purchase = await requestPurchase({
          type: 'in-app',
          request: {
            ios: {
              sku: skuId,
              appAccountToken: userUuid,
            },
          },
        });
        if (purchase && flow == 'ai') {
          handlePayment(purchase as Purchase);
        }
      } catch (e) {
        handlePaymentError(e);
        console.log('===>', e);
      }
    }
  };

  const initiateSubscription = async (
    skuId: string,
    basePlanId: string,
    offerId?: string,
    iosOfferDetails?: OfferSignature,
    psSubReplacementMode?: number
  ) => {
    try {
      if (Platform.OS === 'android' && config) {
        Alert.alert(
          'Caution!',
          'UPI has high failure rate. Please try other payment methods.',

          [{ text: '' }]
        );
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
      const { deviceKey } = await getDeviceKey();
      const subscriptions = await fetchProducts({
        skus: [skuId],
        type: 'subs',
      });
      let activePurchaseToken = '';
      // let activeProductId = '';
      if (Platform.OS === 'android') {
        try {
          const availablePurchases = await getAvailablePurchases();
          if (availablePurchases.length > 0) {
            activePurchaseToken = availablePurchases[0].purchaseToken!;
            // activeProductId = availablePurchases[0].productId;
          }
        } catch (e) {
          console.log('Error fetching available purchases', e);
        }
      }
      if (Platform.OS === 'android') {
        if (!subscriptions || subscriptions.length === 0) {
          throw new Error('No subscription found for the given SKU');
        }
        const subscription = subscriptions[0] as ProductSubscriptionAndroid;
        let subscriptionItem: SubscriptionOffer | undefined;
        if (offerId) {
          subscriptionItem = subscription.subscriptionOffers.find(
            (item) =>
              item.basePlanIdAndroid === basePlanId && item.id === offerId
          );
        } else {
          // When no offerId, find the base plan offer (where id matches basePlanId)
          subscriptionItem = subscription.subscriptionOffers.find(
            (item) =>
              item.basePlanIdAndroid === basePlanId && item.id === basePlanId
          );
        }
        let offerToken = '';
        if (subscriptionItem) {
          offerToken = subscriptionItem.offerTokenAndroid ?? '';
        }
        const googleRequest: {
          skus: string[];
          subscriptionOffers: Array<{ offerToken: string; sku: string }>;
          obfuscatedAccountId: string;
          obfuscatedProfileId: string | undefined;
          isOfferPersonalized: boolean;
          subscriptionProductReplacementParams?: SubscriptionProductReplacementParamsAndroid;
          purchaseToken?: string;
          replacementMode?: number;
        } = {
          skus: [skuId],
          subscriptionOffers: [{ offerToken: offerToken, sku: skuId }],
          obfuscatedAccountId: deviceKey,
          obfuscatedProfileId: userUuid,
          isOfferPersonalized: true,
          purchaseToken: activePurchaseToken || undefined,
          replacementMode: psSubReplacementMode ?? undefined,
        };

        // Only add replacement params if there's an active subscription to replace
        // if (activePurchaseToken && activeProductId) {
        //   googleRequest.subscriptionProductReplacementParams = {
        //     oldProductId: activeProductId,
        //     replacementMode:
        //       'charge-prorated-price' as SubscriptionReplacementModeAndroid,
        //   };

        //   // Track subscription replacement event
        //   AnalyticsManager.logEvent({
        //     eventType: EventEnum.Purchase,
        //     eventName: 'subscription initiated',
        //     properties: {
        //       source: source,
        //       oldProductId: activeProductId,
        //       newProductId: skuId,
        //       basePlanId: basePlanId,
        //       offerId: offerId,
        //       replacementMode: 'charge-prorated-price',
        //       googleRequest,
        //       activePurchaseToken,
        //       activeProductId,
        //     },
        //   });
        // }

        console.log('>>payload', googleRequest);
        await requestPurchase({
          type: 'subs',
          request: {
            google: googleRequest,
          },
        });
      } else if (Platform.OS === 'ios') {
        const res = await requestPurchase({
          type: 'subs',
          request: {
            ios: {
              sku: skuId,
              appAccountToken: userUuid,
              withOffer: iosOfferDetails
                ? {
                    signature: iosOfferDetails.signature,
                    identifier: offerId ?? '',
                    keyIdentifier: iosOfferDetails.keyId,
                    nonce: iosOfferDetails.nonce,
                    timestamp: iosOfferDetails.timestamp,
                  }
                : undefined,
            },
          },
        });
        if (flow === 'premium-discount' && Platform.OS === 'ios') {
          handlePayment(res as Purchase);
        }
      }
    } catch (error) {
      console.log('error', error);
    }
  };
  return { initiatePurchase, initiateSubscription };
};

export default usePurchaseHandler;
