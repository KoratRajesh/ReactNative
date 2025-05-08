import { useCallback, useState } from 'react';
import Purchases, { PurchasesPackage } from 'react-native-purchases';
import { OfferSignature } from '@api/v1/iap/types';
import { Platform } from 'react-native';
import useVerifyPurchaseRevenueCat from '@hooks/revenuecat/useVerifyPurchaseRevenueCat';
import { useFetchOfferProducts, useFetchProducts } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { PurchaseMadePayload } from '@api/v1/revenueCat/types';

type SelectedPlan = {
  baseplanId: string;
  skuId: string;
  skuType: string;
};

const usePurchaseHandlerv2 = (
  selectedPlan?: SelectedPlan,
  flow?: 'offer' | 'normal' | 'ai' | 'premium-discount',
  onSuccess?: () => void,
  onError?: (error: string, pending: boolean, errorCode: string) => void
) => {
  const [isAPendingPayment, setIsAPendingPayment] = useState(false);
  const { refetch: refetchProducts } = useFetchProducts({});
  const { refetch: refetchOfferProducts } = useFetchOfferProducts({});
  const [isProcessing, setIsProcessing] = useState(false);
  const { mutate: verifyPurchaseRevenueCat } = useVerifyPurchaseRevenueCat({
    onSuccess: (data) => {
      const { status, text } = data;
      console.log('--data30', data);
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
    onError: (error) => {
      console.log('--error59', error);
      if (onError) {
        onError(
          'There was an issue verifying the payment. Please contact support.',
          false,
          'SOMETHING_WENT_WRONG'
        );
      }
    },
  });

  const verifyPurchase = useCallback(
    async (purchase: PurchaseMadePayload) => {
      verifyPurchaseRevenueCat({ payload: purchase });
    },
    [verifyPurchaseRevenueCat]
  );

  const initiatePurchase = useCallback(
    async (productId: string) => {
      if (isProcessing) return;

      setIsProcessing(true);

      try {
        const offerings = await Purchases.getOfferings();
        let packageToPurchase: PurchasesPackage | null = null;

        for (const offeringId in offerings.all) {
          const offering = offerings.all[offeringId];
          for (const pkg of offering.availablePackages) {
            if (pkg.product.identifier === productId) {
              packageToPurchase = pkg;
              break;
            }
          }
          if (packageToPurchase) break;
        }
        if (!packageToPurchase) {
          AnalyticsManager.logEvent({
            eventType: EventEnum.RevenueCatPackageNotFound,
            eventName: 'offering not found',
            properties: {
              productId: productId,
            },
          });
          throw new Error(`Package not found for product ID: ${productId}`);
        }

        const purchaseResult = await Purchases.purchasePackage(
          packageToPurchase
        );
        await verifyPurchase(purchaseResult);
      } catch (error) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.RevenueCatError,
          eventName: 'got error while purchase',
          properties: {
            error: error.message,
            errorCode: error.code,
            productId: productId,
          },
        });
        console.log('--error', error.message);
        if (onError) {
          if (error.userCancelled) {
            onError('Purchase was cancelled', false, 'USER_CANCELLED');
          } else {
            onError(
              error.message || 'There was an error processing your purchase',
              false,
              error.code || 'UNKNOWN_ERROR'
            );
          }
        }
      } finally {
        setIsProcessing(false);
      }
    },
    [
      isProcessing,
      onError,
      //  onSuccess,
      verifyPurchase,
    ]
  );
  const initiateSubscription = useCallback(
    async (
      productId: string,
      basePlanId: string,
      offerId?: string,
      iosOfferDetails?: OfferSignature
    ) => {
      if (isProcessing) return;
      console.log(
        '>>initiateSubscription',
        productId,
        basePlanId,
        offerId,
        iosOfferDetails
      );
      setIsProcessing(true);
      try {
        const customerDetails = await Purchases.getCustomerInfo();
        let discountId: string | undefined;
        const id =
          Platform.OS === 'ios' ? productId : `${productId}:${basePlanId}`;
        if (customerDetails.activeSubscriptions.includes(id)) {
          AnalyticsManager.logEvent({
            eventType: EventEnum.RevenueCatErrorSubscriptionActive,
            eventName: 'subscription already active',
            properties: {
              basePlanId: basePlanId,
              productId: productId,
              offerId: offerId,
              customerDetails: customerDetails.activeSubscriptions,
            },
          });
          if (onError) {
            onError(
              'You are already subscribed to this plan',
              false,
              'ALREADY_SUBSCRIBED'
            );
          }
          return;
        }
        const offerings = await Purchases.getOfferings();
        let packageToPurchase: PurchasesPackage | null = null;
        if (!packageToPurchase) {
          for (const offeringId in offerings.all) {
            const offering = offerings.all[offeringId];
            for (const pkg of offering.availablePackages) {
              if (pkg.product.identifier === id) {
                packageToPurchase = pkg;
                break;
              }
            }
            if (packageToPurchase) break;
          }
        }
        if (!packageToPurchase) {
          AnalyticsManager.logEvent({
            eventType: EventEnum.RevenueCatPackageNotFound,
            eventName: 'offering not found',
            properties: {
              basePlanId: basePlanId,
              productId: productId,
              offerId: offerId,
            },
          });
          throw new Error(`Package not found for ID: ${id}`);
        }
        let purchaseResult: PurchaseMadePayload | null = null;

        // For iOS promotional offers
        if (Platform.OS === 'ios' && offerId) {
          const discounts = packageToPurchase?.product?.discounts;
          const discount =
            discounts?.find((d) => d.identifier === offerId.toString()) ||
            discounts?.[0];
          if (!discount) {
            AnalyticsManager.logEvent({
              eventType: EventEnum.RevenueCatErrorDiscountNotFound,
              eventName: 'discount not found',
              properties: {
                basePlanId: basePlanId,
                productId: productId,
                offerId: offerId,
              },
            });
            purchaseResult = await Purchases.purchasePackage(packageToPurchase);
          } else {
            const offers = await Purchases.getPromotionalOffer(
              packageToPurchase.product,
              discount
            );
            if (!offers) {
              purchaseResult = await Purchases.purchasePackage(
                packageToPurchase
              );
            } else {
              discountId = discount.identifier;
              purchaseResult = await Purchases.purchaseDiscountedPackage(
                packageToPurchase,
                offers
              );
            }
          }
        } else if (Platform.OS === 'android' && offerId) {
          const subscriptionOption =
            packageToPurchase.product.subscriptionOptions?.find(
              (option) =>
                option.id === offerId ||
                basePlanId + ':' + offerId === option.id
            );
          if (!subscriptionOption) {
            AnalyticsManager.logEvent({
              eventType: EventEnum.RevenueCatErrorDiscountNotFound,
              eventName: 'discount not found',
              properties: {
                basePlanId: basePlanId,
                productId: productId,
                offerId: offerId,
              },
            });
            purchaseResult = await Purchases.purchasePackage(packageToPurchase);
          } else {
            discountId = subscriptionOption.id;
            purchaseResult = await Purchases.purchaseSubscriptionOption(
              subscriptionOption
            );
          }
        } else {
          purchaseResult = await Purchases.purchasePackage(packageToPurchase);
        }
        await verifyPurchase({ ...purchaseResult, appliedOfferId: discountId });
      } catch (error) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.RevenueCatError,
          eventName: 'got error while purchasing subscription',
          properties: {
            error: error.message,
            errorCode: error.code,
            basePlanId: basePlanId,
            productId: productId,
          },
        });
        if (error.userCancelled) {
          if (onError) {
            onError('Subscription was cancelled', false, 'USER_CANCELLED');
          }
        } else {
          if (onError) {
            onError(
              error.message ||
                'There was an error processing your subscription',
              false,
              error.code || 'UNKNOWN_ERROR'
            );
          }
        }
      } finally {
        setIsProcessing(false);
      }
    },
    [
      isProcessing,
      onError,
      // onSuccess,
      verifyPurchase,
    ]
  );

  return {
    initiatePurchase,
    initiateSubscription,
    isProcessing,
  };
};

export default usePurchaseHandlerv2;
