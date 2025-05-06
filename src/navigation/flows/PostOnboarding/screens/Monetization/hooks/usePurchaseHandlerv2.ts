import { useCallback, useState } from 'react';
import Purchases, {
  MakePurchaseResult,
  PurchasesPackage,
} from 'react-native-purchases';
import { OfferSignature } from '@api/v1/iap/types';
import { Platform } from 'react-native';
import useVerifyPurchaseRevenueCat from '@hooks/revenuecat/useVerifyPurchaseRevenueCat';
import { useFetchOfferProducts, useFetchProducts } from '@hooks';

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
      console.log('--data', data);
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
      console.log('--error', error);
      if (onError) {
        onError(
          'There was an issue verifying the payment. Please contact support.',
          false,
          'INVALID_BACKEND_PLAYSTORE'
        );
      }
    },
  });
  const verifyPurchase = useCallback(
    async (purchase: MakePurchaseResult) => {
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
          throw new Error(`Package not found for product ID: ${productId}`);
        }
        // Make the purchase
        const purchaseResult = await Purchases.purchasePackage(
          packageToPurchase
        );
        // const { productIdentifier } = purchaseResult;
        await verifyPurchase(purchaseResult);
        // if (productIdentifier === productId) {
        //   if (onSuccess) {
        //     onSuccess();
        //   }
        // } else {
        //   if (onError) {
        //     onError(
        //       'Purchase is pending verification',
        //       true,
        //       'PENDING_VERIFICATION'
        //     );
        //   }
        // }
      } catch (error) {
        // Handle purchase errors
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

      setIsProcessing(true);
      try {
        const offerings = await Purchases.getOfferings();
        const id = productId + ':' + basePlanId;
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
          throw new Error(`Package not found for ID: ${id}`);
        }
        let purchaseResult: MakePurchaseResult | null = null;

        // For iOS promotional offers
        if (Platform.OS === 'ios' && iosOfferDetails && offerId) {
          const discounts = packageToPurchase?.product?.discounts;
          const discount = discounts?.find(
            (d) => d.identifier === offerId.toString()
          );
          if (!discount) {
            throw new Error('No promotional discount available');
          }
          const offers = await Purchases.getPromotionalOffer(
            packageToPurchase.product,
            discount
          );
          if (!offers) {
            throw new Error('No promotional offers available');
          }
          purchaseResult = await Purchases.purchaseDiscountedPackage(
            packageToPurchase,
            offers
          );
        } else if (Platform.OS === 'android' && offerId) {
          const subscriptionOption =
            packageToPurchase.product.subscriptionOptions?.find(
              (option) =>
                option.id === offerId ||
                basePlanId + ':' + offerId === option.id
            );
          if (!subscriptionOption) {
            throw new Error(
              `Subscription option with offerId ${offerId} not found`
            );
          }
          purchaseResult = await Purchases.purchaseSubscriptionOption(
            subscriptionOption
          );
        } else {
          purchaseResult = await Purchases.purchasePackage(packageToPurchase);
        }
        await verifyPurchase(purchaseResult);
        // if (
        //   Object.keys(purchaseResult.customerInfo.entitlements.active).length >
        //   0
        // ) {
        //   if (onSuccess) {
        //     onSuccess();
        //   }
        // } else {
        //   if (onError) {
        //     onError(
        //       'Subscription is pending verification',
        //       true,
        //       'PENDING_VERIFICATION'
        //     );
        //   }
        // }
      } catch (error) {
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
