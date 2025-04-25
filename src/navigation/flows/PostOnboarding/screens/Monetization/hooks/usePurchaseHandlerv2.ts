import { useCallback, useState } from 'react';
import Purchases, {
  MakePurchaseResult,
  PurchasesPackage,
} from 'react-native-purchases';
import { OfferSignature } from '@api/v1/iap/types';
import { Platform } from 'react-native';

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
  const [isProcessing, setIsProcessing] = useState(false);
  const initiatePurchase = useCallback(
    async (productId: string) => {
      if (isProcessing) return;

      setIsProcessing(true);

      try {
        const offerings = await Purchases.getOfferings();
        if (!offerings.current) {
          throw new Error('No offerings available');
        }

        let packageToPurchase: PurchasesPackage | null = null;

        if (offerings.current) {
          if (offerings.current.availablePackages) {
            packageToPurchase =
              offerings.current.availablePackages.find((pkg) => {
                return pkg.product.identifier === productId;
              }) || null;
          }
        }

        if (!packageToPurchase) {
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
        }
        if (!packageToPurchase) {
          packageToPurchase =
            offerings.current.availablePackages.find((pkg) =>
              pkg.product.subscriptionOptions?.some(
                (option) => option.productId === productId
              )
            ) || null;
        }
        if (!packageToPurchase) {
          throw new Error(`Package not found for product ID: ${productId}`);
        }
        // Make the purchase
        const { productIdentifier } = await Purchases.purchasePackage(
          packageToPurchase
        );
        if (productIdentifier === productId) {
          if (onSuccess) {
            onSuccess();
          }
        } else {
          if (onError) {
            onError(
              'Purchase is pending verification',
              true,
              'PENDING_VERIFICATION'
            );
          }
        }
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
    [isProcessing, onError, onSuccess]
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
        if (!offerings.current) {
          throw new Error('No offerings available');
        }

        let packageToPurchase: PurchasesPackage | null = null;

        if (offerings.current.availablePackages) {
          packageToPurchase =
            offerings.current.availablePackages.find(
              (pkg) => pkg.product.identifier === productId
            ) || null;
        }

        if (!packageToPurchase) {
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
        }
        if (!packageToPurchase) {
          packageToPurchase =
            offerings.current.availablePackages.find((pkg) =>
              pkg.product.subscriptionOptions?.some(
                (option) => option.productId === productId
              )
            ) || null;
        }
        if (!packageToPurchase) {
          throw new Error(`Package not found for product ID: ${productId}`);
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

        if (
          Object.keys(purchaseResult.customerInfo.entitlements.active).length >
          0
        ) {
          if (onSuccess) {
            onSuccess();
          }
        } else {
          if (onError) {
            onError(
              'Subscription is pending verification',
              true,
              'PENDING_VERIFICATION'
            );
          }
        }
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
    [isProcessing, onError, onSuccess]
  );

  return {
    initiatePurchase,
    initiateSubscription,
    isProcessing,
  };
};

export default usePurchaseHandlerv2;
