import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  usePurchaseDropOffMutation,
  useVerifyPendingPurchasesMutation,
} from '@hooks';
import { ProductDetails, PurchaseDropOffPayload } from '@api/v1/products/types';
import { finishTransaction, getPendingTransactionsIOS } from 'react-native-iap';

interface UseDropOffTrackingProps {
  flowName: string;
  screenName: string;
  source: string;
  selectedPlans: ProductDetails[];
  index: number;
}

const useDropOffTracking = ({
  flowName,
  screenName,
  source,
  selectedPlans,
  index,
}: UseDropOffTrackingProps) => {
  const { mutateAsync: markPurchaseDropoff } = usePurchaseDropOffMutation({});
  const [totalBackgroundTime, setTotalBackgroundTime] = useState(0);
  const appState = useRef(AppState.currentState);
  const backgroundStartTime = useRef<number | null>(null);
  const screenStartTimeRef = useRef<number>(0);
  const isPaymentInPending = useRef(false);
  const purchaseTrackerRef = useRef(false);

  const isRedeemCodeOpened = useRef(false);
  const { mutateAsync } = useVerifyPendingPurchasesMutation({});
  const handlePendingPurchases = useCallback(async () => {
    if (Platform.OS === 'ios') {
      getPendingTransactionsIOS().then(async (purchases) => {
        if (purchases.length === 0) {
          return;
        }
        const transactionsList: {
          product_id: string;
          transaction_date: number;
          transaction_id: string | undefined;
        }[] = [];
        purchases.forEach(async (purchase) => {
          const transactionDetails = {
            product_id: purchase.productId,
            transaction_date: purchase.transactionDate,
            transaction_id: purchase.transactionId,
          };
          transactionsList.push(transactionDetails);
        });
        try {
          await mutateAsync({
            payload: {
              transaction_details: transactionsList,
            },
          });
        } catch (error) {
          console.error('appStoreMutation Error:', error);
        }
        purchases.forEach(async (purchase) => {
          try {
            await finishTransaction({
              purchase,
            });
          } catch (error) {
            console.log('finishTransaction Error:', error);
          }
        });
      });
    }
  }, [mutateAsync]);

  useFocusEffect(
    useCallback(() => {
      if (!screenStartTimeRef.current) screenStartTimeRef.current = Date.now();
    }, [])
  );

  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (
        appState.current.match(/active|inactive/) &&
        nextAppState === 'background'
      ) {
        backgroundStartTime.current = Date.now();
      }
      if (
        appState.current === 'background' &&
        nextAppState.match(/active|inactive/)
      ) {
        if (backgroundStartTime.current) {
          const timeSpent = Date.now() - backgroundStartTime.current;
          setTotalBackgroundTime((prev) => prev + timeSpent);
          backgroundStartTime.current = null;
        }
        if (isRedeemCodeOpened.current) {
          isRedeemCodeOpened.current = false;
          handlePendingPurchases();
        }
      }
      appState.current = nextAppState;
    };
    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange
    );
    return () => {
      subscription.remove();
    };
  }, [handlePendingPurchases]);

  const callPurchaseDropOffAPI = useCallback(
    ({ errorCode, fromClose }: { errorCode?: string; fromClose?: boolean }) => {
      const drop_off_type = fromClose
        ? 1
        : errorCode === 'E_USER_CANCELLED'
        ? 2
        : 3;
      const time_spent_ms =
        screenStartTimeRef.current > 0
          ? Math.max(
              Date.now() - screenStartTimeRef.current - totalBackgroundTime,
              0
            )
          : 0;
      const planDetails = selectedPlans[index];
      if (planDetails) {
        const dropOffPayload: PurchaseDropOffPayload = {
          drop_off_type,
          flow_name: flowName,
          product_details: {
            base_plan_identifier: planDetails.basePlanIdentifier,
            is_offer: planDetails.isOffer,
            offer_identifier: planDetails.offerIdentifier,
            price: planDetails.price,
            product_group_type: planDetails.groupType,
            product_sku_id: planDetails.productSkuId,
            product_type: planDetails.type,
            validity_type: planDetails.validityType,
          },
          screen_name: screenName,
          source_name: source,
          time_spent_ms,
        };
        if (!isPaymentInPending.current) {
          markPurchaseDropoff({ payload: dropOffPayload });
        }
      }
    },
    [
      flowName,
      index,
      markPurchaseDropoff,
      screenName,
      source,
      selectedPlans,
      totalBackgroundTime,
    ]
  );

  return {
    callPurchaseDropOffAPI,
    isPaymentInPending,
    purchaseTrackerRef,
    isRedeemCodeOpened,
  };
};
export default useDropOffTracking;
