import { Props } from './types';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, AppStateStatus, Modal, Pressable, View } from 'react-native';
import {
  FlowScreenProductsResponse,
  ProductDetails,
  PurchaseDropOffPayload,
} from '@api/v1/products/types';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  CircularTimer,
  HighlightedText,
  PrimaryButton,
  ProfileBoostIcon,
  StyledText,
} from '@components';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import {
  usePaginatedShortcutMatchQuery,
  usePurchaseDropOffMutation,
} from '@hooks';
import { useFocusEffect } from '@react-navigation/native';
import { debounce } from '@utils';
import { getUniqueSkusForFlow } from '@navigation/flows/PostOnboarding/screens/Monetization/utils';
import { getProducts } from 'react-native-iap';
import { usePurchaseHandler } from '@navigation/flows/PostOnboarding/screens/Monetization/hooks';
import {
  LoaderModal,
  PaymentFailedModal,
  PaymentPendingModal,
  PaymentSuccessModal,
} from '@navigation/flows/PostOnboarding/screens/Monetization/screens/Pricing/components';
import AnimatedLottieView from 'lottie-react-native';
import { PurchasableGroupTypes } from '@types';
import { LinearGradient } from 'expo-linear-gradient';

const expiresIn = 6 * 60 * 60 * 1000;

const OneDayOffer = ({
  onTapClose,
  screenDetails,
  source,
  onPaymentSuccess,
}: Props) => {
  const [isCloseEnable, setIsCloseEnable] = useState(false);
  const onTapOutside = () => {
    if (isCloseEnable) onTapClose();
  };
  const onTimeout = () => {
    console.log('====>');
    setIsCloseEnable(true);
  };

  const lottieRef = useRef<AnimatedLottieView>(null);
  const [remainingTime, setRemainingTime] = useState(expiresIn);
  const intervalRef = useRef<number | null>(null);
  const hasEnded = useRef(false);

  useEffect(() => {
    setRemainingTime(expiresIn);
    hasEnded.current = false;
  }, []);
  useEffect(() => {
    if (remainingTime <= 0) return;

    intervalRef.current = setInterval(() => {
      setRemainingTime((prev) => {
        const newTime = prev - 1000;
        if (newTime <= 0) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          if (!hasEnded.current) {
            hasEnded.current = true;
            // onTimeEnd?.();
          }
          return 0;
        }
        return newTime;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [remainingTime]);
  const time = useMemo(() => {
    const hours = Math.floor(remainingTime / 3600000);
    const minutes = Math.floor((remainingTime % 3600000) / 60000);
    const seconds = Math.floor((remainingTime % 60000) / 1000);
    return { hours, minutes, seconds };
  }, [remainingTime]);

  const formatTime = (val: number) => String(val).padStart(2, '0');
  const unitLabel = time.hours > 0 ? 'Hrs' : time.minutes > 0 ? 'Mins' : 'Secs';

  const flowName = ProductFlow.ShortcutDropOffFlow;

  const [selectedBasePlan, setSelectedBasePlan] = useState<ProductDetails>();
  const [loading, setLoading] = useState(false);
  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);

  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
  const [errorModalVisivle, setErrorModalVisivle] = useState(false);
  const [hasInitiatedPurchase, setHasInitiatedPurchase] = useState(false);

  const pendingLottieRef = useRef<AnimatedLottieView>(null);
  const loaderLottieRef = useRef<AnimatedLottieView>(null);
  const successLottieRef = useRef<AnimatedLottieView>(null);

  const purchaseTrackerRef = useRef(false);
  const [successModalVisivle, setSuccessModalVisivle] = useState(false);
  const openSuccessModal = useCallback(() => setSuccessModalVisivle(true), []);
  const closeSuccessModal = useCallback(
    () => setSuccessModalVisivle(false),
    []
  );

  const [currentGroupType, setCurrentGroupType] =
    useState<PurchasableGroupTypes>();

  const purchaseProducts: FlowScreenProductsResponse | null = useMemo(() => {
    const flowDetails = screenDetails?.flowDetails?.[flowName] ?? [];
    return flowDetails[0] ?? null;
  }, [flowName, screenDetails?.flowDetails]);

  const abExperiment = useMemo(() => {
    return purchaseProducts?.abExperiment;
  }, [purchaseProducts?.abExperiment]);

  const baseplans = useMemo(() => {
    return purchaseProducts?.productDetails ?? [];
  }, [purchaseProducts?.productDetails]);

  const { refetch: refetchProfiles } = usePaginatedShortcutMatchQuery();
  const onSuccess = useCallback(() => {
    stopLoading();
    purchaseTrackerRef.current = true;
    if (selectedBasePlan?.groupType === 'SHORTCUT_PROFILE') {
      setTimeout(() => {
        refetchProfiles();
      }, 100);
    }
    openSuccessModal();
    AnalyticsManager.logEvent({
      eventType: EventEnum.PaymentSuccessPopup,
      eventName: 'Appeared',
      properties: {
        screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
        screen_ab_exp_name: abExperiment?.abExpName ?? '',
        screen_ab_platform: abExperiment?.abPlatform ?? '',
        product_ab_exp_variant:
          selectedBasePlan?.abExperiment?.abExpVariant ?? '',
        product_ab_exp_name: selectedBasePlan?.abExperiment?.abExpName ?? '',
        product_ab_platform: selectedBasePlan?.abExperiment?.abPlatform ?? '',
        source: flowName,
        option: `${selectedBasePlan?.labelCount ?? ''} ${
          selectedBasePlan?.label ?? ''
        }`,
        validityCount: selectedBasePlan?.validityCount ?? '',
        validityType: selectedBasePlan?.validityType,
        groupType: selectedBasePlan?.groupType,
        price: selectedBasePlan?.price ?? 0,
      },
    });
  }, [
    abExperiment?.abExpName,
    abExperiment?.abExpVariant,
    abExperiment?.abPlatform,
    flowName,
    openSuccessModal,
    refetchProfiles,
    selectedBasePlan?.abExperiment?.abExpName,
    selectedBasePlan?.abExperiment?.abExpVariant,
    selectedBasePlan?.abExperiment?.abPlatform,
    selectedBasePlan?.groupType,
    selectedBasePlan?.label,
    selectedBasePlan?.labelCount,
    selectedBasePlan?.price,
    selectedBasePlan?.validityCount,
    selectedBasePlan?.validityType,
    stopLoading,
  ]);

  const { mutateAsync: markPurchaseDropoff } = usePurchaseDropOffMutation({});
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

  const isPaymentInPending = useRef(false);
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

  const onSuccessAnimationFinish = () => {
    closeSuccessModal();
    setTimeout(() => {
      onPaymentSuccess(
        selectedBasePlan?.groupType ?? 'SHORTCUT_PROFILE',
        `You bought ${
          selectedBasePlan?.labelCount === 'inf'
            ? ''
            : selectedBasePlan?.labelCount
        } ${selectedBasePlan?.label} for ₹${selectedBasePlan?.price}`,
        purchaseTrackerRef.current,
        selectedBasePlan?.validityCount
      );
    }, 500);
  };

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
    if (purchaseProducts) {
      const uniqueSkus = getUniqueSkusForFlow([purchaseProducts]);
      getProducts({ skus: uniqueSkus.consumable });
    }
  }, [purchaseProducts]);

  const callBuyButtonEvent = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ShortcutOfferScreen,
      eventName: 'Buy Button',
      properties: {
        screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
        screen_ab_exp_name: abExperiment?.abExpName ?? '',
        screen_ab_platform: abExperiment?.abPlatform ?? '',
        product_ab_exp_variant:
          selectedBasePlan?.abExperiment?.abExpVariant ?? '',
        option: `${selectedBasePlan?.labelCount ?? ''} ${
          selectedBasePlan?.label ?? ''
        }`,
        product_ab_exp_name: selectedBasePlan?.abExperiment?.abExpName ?? '',
        product_ab_platform: selectedBasePlan?.abExperiment?.abPlatform ?? '',
        source: flowName,
        timer_status: timerStatus.current,
        price: selectedBasePlan?.price ?? 0,
      },
    });
  }, [
    abExperiment?.abExpName,
    abExperiment?.abExpVariant,
    abExperiment?.abPlatform,
    flowName,
    selectedBasePlan,
  ]);

  const onPressBuyButton = async () => {
    callBuyButtonEvent();
    const productSkuId = selectedBasePlan?.productSkuId ?? '';
    setCurrentGroupType(selectedBasePlan?.groupType);
    setHasInitiatedPurchase(true);
    if (selectedBasePlan?.type === 'SUBSCRIPTION') {
      // const basePlanIdentifier = selectedBasePlan?.basePlanIdentifier ?? '';
      // const offerIdentifier = selectedBasePlan?.offerIdentifier;
      // const isOffer = selectedBasePlan?.isOffer;
      // if (isOffer && isIosSubscriptionOffersEnabled && Platform.OS === 'ios') {
      //   const offerCode = selectedBasePlan?.offerCode;
      //   const offerType = selectedBasePlan?.offerType;
      //   if (offerType === 'CUSTOM_CODE' && offerCode) {
      //     Linking.openURL(
      //       `https://apps.apple.com/redeem/?ctx=offercodes&id=1551217274&code=${offerCode}`
      //     );
      //   } else if (
      //     offerType === 'PROMOTIONAL' &&
      //     offerIdentifier &&
      //     offerSignatures
      //   ) {
      //     const iosOfferDetails = offerSignatures[offerIdentifier];
      //     startLoading();
      //     initiateSubscription(
      //       productSkuId,
      //       basePlanIdentifier,
      //       offerIdentifier,
      //       iosOfferDetails
      //     );
      //   }
      // } else {
      //   startLoading();
      //   initiateSubscription(
      //     productSkuId,
      //     basePlanIdentifier,
      //     offerIdentifier,
      //     undefined
      //   );
      // }
    } else {
      startLoading();
      initiatePurchase(productSkuId);
    }
  };

  const formatProfiles = (profiles: ProductDetails[]): string => {
    const counts = profiles
      .map((p) => Number(p.labelCount))
      .filter((c) => !isNaN(c) && c > 0);
    if (counts.length === 0) return '';
    const countStrings = counts.map((c) => `${c} profile${c > 1 ? 's' : ''}`);
    if (countStrings.length === 1) return countStrings[0];
    return `${countStrings.slice(0, -1).join(', ')} and ${
      countStrings[countStrings.length - 1]
    }`;
  };
  const shortcutPlanOptions = useMemo(
    () => formatProfiles(baseplans),
    [baseplans]
  );

  const firstTimeRef = useRef(true);
  useEffect(() => {
    if (firstTimeRef.current) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ShortcutOfferScreen,
        eventName: 'Offer Triggered',
        properties: {
          screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
          screen_ab_exp_name: abExperiment?.abExpName ?? '',
          screen_ab_platform: abExperiment?.abPlatform ?? '',
          source: flowName,
          options: shortcutPlanOptions,
        },
      });
      firstTimeRef.current = false;
    }
  }, [
    abExperiment?.abExpName,
    abExperiment?.abExpVariant,
    abExperiment?.abPlatform,
    flowName,
    shortcutPlanOptions,
  ]);

  useEffect(() => {
    if (selectedBasePlan === undefined && baseplans.length > 0) {
      setSelectedBasePlan(baseplans[0]);
    }
  }, [baseplans, selectedBasePlan]);

  const buttonLabel = useMemo(() => {
    return 'Boost 1 full day for ₹79';
    // return `${
    //   selectedBasePlan?.labelCount === 'inf' ? '' : selectedBasePlan?.labelCount
    // } ${selectedBasePlan?.label} for ₹${selectedBasePlan?.price}`;
  }, []);
  const singlePlanHighlightedText = [
    '1',
    '79', //TODO
    String(selectedBasePlan?.labelCount ?? ''),
    '₹',
    String(selectedBasePlan?.price ?? ''),
  ];

  const timerStatus = useRef('active');

  return (
    <>
      <View style={styles.wrapper}>
        <Pressable style={styles.bgWrapper} onPress={onTapOutside} />
        <Pressable onPress={onTapOutside}>
          <FastImage
            resizeMode="contain"
            source={require('@images/shortcut/half_rays.webp')}
            style={styles.halfRays}
          />
        </Pressable>
        <View style={styles.insideWrap}>
          <LinearGradient
            colors={['#0D3B5C', '#071C2C']}
            style={styles.gradientBg}
          />
          <LinearGradient
            colors={['#000000', '#071F31']}
            style={styles.insideGradientBg}
          />
          <FastImage
            resizeMode="contain"
            source={require('@images/user-profile/boost-hrs.webp')}
            style={styles.justForYou}
          />
          <View style={styles.timerWrapper}>
            <CircularTimer
              showCrossBorder
              seconds={5}
              onClose={onTapClose}
              onTimeout={onTimeout}
            />
          </View>
          <StyledText style={styles.infoText} variant="b-ultra">
            You unlocked a surprise offer! Get more Visibility → Likes → Matches
          </StyledText>
          <View style={styles.bottom}>
            <View style={{ paddingTop: 8, gap: 8 }}>
              <LinearGradient
                colors={['#03253A', '#093B5D']}
                style={styles.gradientBg}
              />
              <HighlightedText
                color={colors.background.tidalGreen}
                colorVariant="b-ultra"
                coloredWords={singlePlanHighlightedText}
                normalColor={colors.background.arcticBlue}
                style={styles.infoText}
                text={buttonLabel}
                variant="b1"
              />
              <PrimaryButton
                icon={<ProfileBoostIcon color={colors.primary.yaleBlue} />}
                label={'Boost now'}
                variant="white"
                onPress={onPressBuyButton}
              />
            </View>
            <View style={styles.timerInfo}>
              <AnimatedLottieView
                ref={lottieRef}
                autoPlay
                loop
                cacheComposition={false}
                source={require('@lottie/user-profile/alert-blinker.json')}
                style={styles.blink}
              />
              <StyledText style={styles.whiteColor} variant="b2">
                Expires in{' '}
                <StyledText style={styles.tidalGreenColor} variant="b2">
                  {formatTime(time.hours)}:{formatTime(time.minutes)}:
                  {formatTime(time.seconds)}{' '}
                </StyledText>
                <StyledText style={styles.whiteColor} variant="b2">
                  {unitLabel}
                </StyledText>
              </StyledText>
            </View>
          </View>
        </View>
      </View>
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
          groupType={currentGroupType ?? 'SUBSCRIPTION'}
          onClose={() => {
            setErrorModalVisivle(false);
          }}
        />
      </Modal>
      {/* success modal */}
      <Modal
        transparent
        animationType="fade"
        visible={successModalVisivle ? hasInitiatedPurchase : false}
        onShow={() => successLottieRef.current?.play()}
      >
        <PaymentSuccessModal
          ref={successLottieRef}
          onAnimationFinish={onSuccessAnimationFinish}
        />
      </Modal>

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

export default OneDayOffer;
