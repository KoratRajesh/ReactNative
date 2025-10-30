import { CrossIcon, HighlightedText, StyledText } from '@components';
import { colors } from '@foundation';
import { AppState, AppStateStatus, Modal, Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import { Props } from './types';
import AnimatedLottieView from 'lottie-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlowScreenProductsResponse,
  ProductDetails,
  PurchaseDropOffPayload,
} from '@api/v1/products/types';
import { usePurchaseHandler } from '@navigation/flows/PostOnboarding/screens/Monetization/hooks';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { PurchasableGroupTypes } from '@types';
import { debounce } from '@utils';
import { usePurchaseDropOffMutation } from '@hooks';
import { useFocusEffect } from '@react-navigation/native';
import { getUniqueSkusForFlow } from '@navigation/flows/PostOnboarding/screens/Monetization/utils';
import { getProducts } from 'react-native-iap';
import LoaderModal from '@navigation/flows/PostOnboarding/screens/Monetization/screens/Pricing/components/LoaderModal';
import PaymentPendingModal from '@navigation/flows/PostOnboarding/screens/Monetization/screens/Pricing/components/PaymentPendingModal/PaymentPendingModal';
import PaymentFailedModal from '@navigation/flows/PostOnboarding/screens/Monetization/screens/Pricing/components/PaymentFailedModal/PaymentFailedModal';
// import {
//   LoaderModal,
//   PaymentFailedModal,
//   PaymentPendingModal,
//   PaymentSuccessModal,
// } from '@navigation/flows/PostOnboarding/screens/Monetization/screens/Pricing/components';

const DayOfferCard = ({
  dismissModal,
  title,
  titleHighlightedWords,
  price,
  expiresIn,
  onTimeEnd,
  // onPaymentSuccess,
  screenDetails,
}: Props) => {
  const infoTitle = title ?? 'Boost 1 day for';
  const infoHighlightedWords = titleHighlightedWords ?? ['1 day'];
  const priceInfo = price ?? 99;
  const source = 'Profile Landing Page';

  const flowName = ProductFlow.JustForYouOffer;
  const purchaseProducts: FlowScreenProductsResponse | null = useMemo(() => {
    const flowDetails = screenDetails?.flowDetails?.[flowName] ?? [];
    return flowDetails[0] ?? null;
  }, [flowName, screenDetails?.flowDetails]);

  // const offerEndTime = useMemo(() => {
  // return new Date(purchaseProducts?.offerExpiresAt ?? '')?.getTime() || 0;
  // }, [expiresIn]);

  const baseplans = useMemo(() => {
    return purchaseProducts?.productDetails ?? [];
  }, [purchaseProducts?.productDetails]);

  const pendingLottieRef = useRef<AnimatedLottieView>(null);
  const loaderLottieRef = useRef<AnimatedLottieView>(null);
  // const successLottieRef = useRef<AnimatedLottieView>(null);

  const [loading, setLoading] = useState(false);
  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);

  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
  const [errorModalVisivle, setErrorModalVisivle] = useState(false);
  const [hasInitiatedPurchase, setHasInitiatedPurchase] = useState(false);

  const purchaseTrackerRef = useRef(false);
  // const [successModalVisivle, setSuccessModalVisivle] = useState(false);
  // const openSuccessModal = useCallback(() => setSuccessModalVisivle(true), []);
  // const closeSuccessModal = useCallback(
  //   () => setSuccessModalVisivle(false),
  //   []
  // );
  const [selectedBasePlan, setSelectedBasePlan] = useState<ProductDetails>();

  useEffect(() => {
    if (selectedBasePlan === undefined && baseplans.length > 0) {
      setSelectedBasePlan(baseplans[0]);
    }
  }, [baseplans, selectedBasePlan]);

  const [remainingTime, setRemainingTime] = useState(expiresIn);
  const intervalRef = useRef<number | null>(null);
  const hasEnded = useRef(false);

  useEffect(() => {
    setRemainingTime(expiresIn);
    hasEnded.current = false;
  }, [expiresIn]);

  const isPaymentInPending = useRef(false);

  const onSuccess = useCallback(() => {
    stopLoading();
    purchaseTrackerRef.current = true;
    // openSuccessModal();
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.PaymentSuccessPopup,
    //   eventName: 'Appeared',
    //   properties: {
    //     screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
    //     screen_ab_exp_name: abExperiment?.abExpName ?? '',
    //     screen_ab_platform: abExperiment?.abPlatform ?? '',
    //     product_ab_exp_variant:
    //       selectedBasePlan?.abExperiment?.abExpVariant ?? '',
    //     product_ab_exp_name: selectedBasePlan?.abExperiment?.abExpName ?? '',
    //     product_ab_platform: selectedBasePlan?.abExperiment?.abPlatform ?? '',
    //     source: flowName,
    //     option: `${selectedBasePlan?.labelCount ?? ''} ${
    //       selectedBasePlan?.label ?? ''
    //     }`,
    //     validityCount: selectedBasePlan?.validityCount ?? '',
    //     validityType: selectedBasePlan?.validityType,
    //     groupType: selectedBasePlan?.groupType,
    //     price: selectedBasePlan?.price ?? 0,
    //   },
    // });
  }, [
    // abExperiment?.abExpName,
    // abExperiment?.abExpVariant,
    // abExperiment?.abPlatform,
    // flowName,
    // openSuccessModal,
    // refetchProfiles,
    // selectedBasePlan?.abExperiment?.abExpName,
    // selectedBasePlan?.abExperiment?.abExpVariant,
    // selectedBasePlan?.abExperiment?.abPlatform,
    // selectedBasePlan?.groupType,
    // selectedBasePlan?.label,
    // selectedBasePlan?.labelCount,
    // selectedBasePlan?.price,
    // selectedBasePlan?.validityCount,
    // selectedBasePlan?.validityType,
    stopLoading,
  ]);

  const [totalBackgroundTime, setTotalBackgroundTime] = useState(0);
  const appState = useRef(AppState.currentState);
  const backgroundStartTime = useRef<number | null>(null);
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
  }, [totalBackgroundTime]);

  const screenStartTimeRef = useRef<number>(0);
  useFocusEffect(
    useCallback(() => {
      if (!screenStartTimeRef.current) screenStartTimeRef.current = Date.now();
    }, [])
  );

  const { mutateAsync: markPurchaseDropoff } = usePurchaseDropOffMutation({});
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
      const planDetails = selectedBasePlan;
      if (planDetails) {
        const dropOffPayload: PurchaseDropOffPayload = {
          drop_off_type,
          flow_name: flowName,
          product_details: {
            base_plan_identifier: planDetails.basePlanIdentifier,
            is_offer: planDetails.isOffer,
            offer_identifier: planDetails.offerIdentifier,
            price: planDetails.price ?? 0,
            product_group_type: planDetails.groupType,
            product_sku_id: planDetails.productSkuId,
            product_type: planDetails.type,
            validity_type: planDetails.validityType,
          },
          screen_name: purchaseProducts?.screenName ?? '',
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
      markPurchaseDropoff,
      purchaseProducts?.screenName,
      selectedBasePlan,
      source,
      totalBackgroundTime,
    ]
  );

  const debouncedDropOff = useMemo(
    () =>
      debounce(
        'call-drop-off-api',
        (errorCode: string) => callPurchaseDropOffAPI({ errorCode }),
        500
      ),
    [callPurchaseDropOffAPI]
  );

  const onError = useCallback(
    (error: string, pending: boolean, errorCode: string) => {
      if (error) {
        isPaymentInPending.current = pending;
        debouncedDropOff(errorCode);
        stopLoading();
        if (pending) {
          setPendingModalVisivle(true);
          return;
        }
        if (errorCode !== 'E_USER_CANCELLED') {
          setErrorModalVisivle(true);
        } else {
          purchaseTrackerRef.current = false;
          setErrorModalVisivle(false);
        }
      }
    },
    [debouncedDropOff, stopLoading]
  );

  const { initiatePurchase } = usePurchaseHandler(
    {
      baseplanId: selectedBasePlan?.basePlanIdentifier ?? '',
      skuId: selectedBasePlan?.productSkuId ?? '',
      skuType: selectedBasePlan?.type ?? '',
    },
    selectedBasePlan?.isOffer ? 'offer' : 'normal',
    onSuccess,
    onError,
    source
  );

  useEffect(() => {
    if (remainingTime <= 0) return;

    intervalRef.current = setInterval(() => {
      setRemainingTime((prev) => {
        const newTime = prev - 1000;
        if (newTime <= 0) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          if (!hasEnded.current) {
            hasEnded.current = true;
            onTimeEnd?.();
          }
          return 0;
        }
        return newTime;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [onTimeEnd, remainingTime]);

  const time = useMemo(() => {
    const hours = Math.floor(remainingTime / 3600000);
    const minutes = Math.floor((remainingTime % 3600000) / 60000);
    const seconds = Math.floor((remainingTime % 60000) / 1000);
    return { hours, minutes, seconds };
  }, [remainingTime]);

  const formatTime = (val: number) => String(val).padStart(2, '0');
  const unitLabel = time.hours > 0 ? 'Hrs' : time.minutes > 0 ? 'Mins' : 'Secs';

  useEffect(() => {
    if (purchaseProducts) {
      const uniqueSkus = getUniqueSkusForFlow([purchaseProducts]);
      getProducts({ skus: uniqueSkus.consumable });
    }
  }, [purchaseProducts]);

  const callBuyButtonEvent = useCallback(
    () => {
      // AnalyticsManager.logEvent({
      //   eventType: EventEnum.ShortcutOfferScreen,
      //   eventName: 'Buy Button',
      //   properties: {
      //     screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
      //     screen_ab_exp_name: abExperiment?.abExpName ?? '',
      //     screen_ab_platform: abExperiment?.abPlatform ?? '',
      //     product_ab_exp_variant:
      //       selectedBasePlan?.abExperiment?.abExpVariant ?? '',
      //     option: `${selectedBasePlan?.labelCount ?? ''} ${
      //       selectedBasePlan?.label ?? ''
      //     }`,
      //     product_ab_exp_name: selectedBasePlan?.abExperiment?.abExpName ?? '',
      //     product_ab_platform: selectedBasePlan?.abExperiment?.abPlatform ?? '',
      //     source: flowName,
      //     timer_status: timerStatus.current,
      //     price: selectedBasePlan?.price ?? 0,
      //   },
      // });
    },
    [
      // abExperiment?.abExpName,
      // abExperiment?.abExpVariant,
      // abExperiment?.abPlatform,
      // flowName,
      // selectedBasePlan,
    ]
  );

  const [currentGroupType, setCurrentGroupType] =
    useState<PurchasableGroupTypes>();

  const onPressFullCard = () => {
    callBuyButtonEvent();
    const productSkuId = selectedBasePlan?.productSkuId ?? '';
    setCurrentGroupType(selectedBasePlan?.groupType);
    setHasInitiatedPurchase(true);
    if (selectedBasePlan?.type === 'SUBSCRIPTION') {
      //ADD SUBSCRIPTION FLOW IF NEEDED
    } else {
      startLoading();
      initiatePurchase(productSkuId);
    }
  };

  // const onSuccessAnimationFinish = () => {
  //   closeSuccessModal();
  //   if (selectedBasePlan) {
  //     setTimeout(() => {
  //       onPaymentSuccess(
  //         selectedBasePlan.groupType,
  //         `You bought ${
  //           selectedBasePlan?.labelCount === 'inf'
  //             ? ''
  //             : selectedBasePlan?.labelCount
  //         } ${selectedBasePlan?.label} for ₹${selectedBasePlan?.price}`,
  //         purchaseTrackerRef.current
  //       );
  //     }, 500);
  //   }
  // };

  return (
    <>
      <Pressable style={styles.wrapper} onPress={onPressFullCard}>
        <FastImage
          source={require('@images/user-profile/pip-boost.webp')}
          style={styles.bgImage}
        />
        <View style={styles.innerWrapper}>
          <View style={styles.infoWrap}>
            <HighlightedText
              exactMatch
              color={colors.background.tidalGreen}
              colorVariant="b-ultra"
              coloredWords={infoHighlightedWords}
              normalColor={colors.common.white}
              text={infoTitle}
              variant="b-ultra"
            />
            <StyledText style={styles.subTitle} variant="h2">
              {`₹${priceInfo}`}
            </StyledText>
          </View>
          <View style={styles.timerInfo}>
            <StyledText style={styles.whiteColor} variant="c1-m">
              Expires in{' '}
              <StyledText style={styles.tidalGreenColor} variant="c1-m">
                {formatTime(time.hours)}:{formatTime(time.minutes)}:
                {formatTime(time.seconds)}{' '}
              </StyledText>
              <StyledText style={styles.whiteColor} variant="c1-m">
                {unitLabel}
              </StyledText>
            </StyledText>
          </View>
        </View>
        <Pressable
          hitSlop={32}
          style={styles.crossIconWrapper}
          onPress={dismissModal}
        >
          <CrossIcon color={colors.common.white} size={16} />
        </Pressable>
      </Pressable>
      {/* pending modal */}
      <PaymentPendingModal
        ref={pendingLottieRef}
        isModalVisible={pendingModalVisivle}
        onShow={() => pendingLottieRef.current?.play()}
        onClose={() => {
          setPendingModalVisivle(false);
        }}
      />
      {/* error modal */}
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={errorModalVisivle ? hasInitiatedPurchase : false}
      >
        <PaymentFailedModal
          groupType={currentGroupType ?? 'BOOST_PROFILE_1_DAY'}
          onClose={() => {
            setErrorModalVisivle(false);
          }}
        />
      </Modal>
      {/* success modal */}
      {/* <Modal
        transparent
        animationType="fade"
        visible={successModalVisivle ? hasInitiatedPurchase : false}
        onShow={() => successLottieRef.current?.play()}
      >
        <PaymentSuccessModal
          ref={successLottieRef}
          onAnimationFinish={onSuccessAnimationFinish}
        />
      </Modal> */}
      {/* loader modal */}
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={loading}
        onShow={() => loaderLottieRef.current?.play()}
      >
        <LoaderModal ref={loaderLottieRef} />
      </Modal>
    </>
  );
};

export default DayOfferCard;
