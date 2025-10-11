import { PlanSectionProps, Props } from './types';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppState,
  AppStateStatus,
  Modal,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import {
  FlowScreenProductsResponse,
  ProductDetails,
  PurchaseDropOffPayload,
} from '@api/v1/products/types';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  CrossIcon,
  HighlightedText,
  PrimaryButton,
  Show,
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
  PopularChip,
  PriceCard,
} from '@navigation/flows/PostOnboarding/screens/Monetization/screens/Pricing/components';
import AnimatedLottieView from 'lottie-react-native';
import { PurchasableGroupTypes } from '@types';
import { LinearGradient } from 'expo-linear-gradient';
import TimerPrimaryButton from '@components/oasis/Button/PrimaryButton/TImerPrimaryButton';

const OFFER_TIMER = 60;
const ShortcutDropOff = ({
  onTapClose,
  screenDetails,
  source,
  onPaymentSuccess,
}: Props) => {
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
        screen_ab_exp_variant:
          baseplans.length === 1
            ? 'PACKAGE_2_v1'
            : abExperiment?.abExpVariant ?? '',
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
      },
    });
  }, [
    abExperiment?.abExpName,
    abExperiment?.abExpVariant,
    abExperiment?.abPlatform,
    baseplans.length,
    flowName,
    openSuccessModal,
    refetchProfiles,
    selectedBasePlan?.abExperiment?.abExpName,
    selectedBasePlan?.abExperiment?.abExpVariant,
    selectedBasePlan?.abExperiment?.abPlatform,
    selectedBasePlan?.groupType,
    selectedBasePlan?.label,
    selectedBasePlan?.labelCount,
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
            price: planDetails.price,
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

  const onPressClose = () => {
    if (!purchaseTrackerRef.current) {
      callPurchaseDropOffAPI({ fromClose: true });
    }
    onTapClose();
  };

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
        screen_ab_exp_variant:
          baseplans.length === 1
            ? 'PACKAGE_2_v1'
            : abExperiment?.abExpVariant ?? '',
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
      },
    });
  }, [
    abExperiment?.abExpName,
    abExperiment?.abExpVariant,
    abExperiment?.abPlatform,
    baseplans.length,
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

  const discountText = useMemo(
    () => selectedBasePlan?.discountText ?? '',
    [selectedBasePlan?.discountText]
  );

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
          screen_ab_exp_variant:
            baseplans.length === 1
              ? 'PACKAGE_2_v1'
              : abExperiment?.abExpVariant ?? '',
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
    baseplans.length,
    flowName,
    shortcutPlanOptions,
  ]);

  useEffect(() => {
    if (selectedBasePlan === undefined && baseplans.length > 0) {
      setSelectedBasePlan(baseplans[0]);
    }
  }, [baseplans, selectedBasePlan]);

  const headerText = purchaseProducts.templateDetails?.headerText ?? '';
  const bgUrl = purchaseProducts.templateDetails?.otherMeta.bgUrl ?? '';
  const highlightedText =
    purchaseProducts.templateDetails?.otherMeta.highlightedWords ?? [];
  const buttonLabel = useMemo(() => {
    return `Get ${
      selectedBasePlan?.labelCount === 'inf' ? '' : selectedBasePlan?.labelCount
    } ${selectedBasePlan?.label} for ₹${selectedBasePlan?.price}`;
  }, [
    selectedBasePlan?.label,
    selectedBasePlan?.labelCount,
    selectedBasePlan?.price,
  ]);

  const onClickPlan = useCallback(
    (plan: ProductDetails, label: string) => {
      console.log(label);
      if (loading) return;
      AnalyticsManager.logEvent({
        eventType: EventEnum.ShortcutOfferScreen,
        eventName: 'Option Selected',
        properties: {
          option: `${selectedBasePlan?.labelCount ?? ''} ${
            selectedBasePlan?.label ?? ''
          }`,
          screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
          screen_ab_exp_name: abExperiment?.abExpName ?? '',
          screen_ab_platform: abExperiment?.abPlatform ?? '',
          product_ab_exp_variant: plan?.abExperiment?.abExpVariant ?? '',
          product_ab_exp_name: plan?.abExperiment?.abExpName ?? '',
          product_ab_platform: plan?.abExperiment?.abPlatform ?? '',
          source: flowName,
        },
      });
      setSelectedBasePlan(plan);
    },
    [
      abExperiment?.abExpName,
      abExperiment?.abExpVariant,
      abExperiment?.abPlatform,
      flowName,
      loading,
      selectedBasePlan?.label,
      selectedBasePlan?.labelCount,
    ]
  );

  const bHeader = `You unlocked a surprise offer! Get Top ${
    selectedBasePlan?.labelCount ?? 5
  } profiles specially curated for you`;
  const singlePlanHighlightedText = [
    String(selectedBasePlan?.labelCount ?? ''),
    '₹',
    String(selectedBasePlan?.price ?? ''),
  ];

  const [displayTime, setDisplayTime] = useState(OFFER_TIMER);
  const [isTimerFinish, setIsTimerFinish] = useState(false);
  const [removeTimer, setRemoveTimer] = useState(false);
  const userPressClaimNow = useRef(false);

  const callEventForCloseOrExpire = (forClose: boolean) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ShortcutOfferScreen,
      eventName: forClose ? 'Close button' : 'Expired',
      properties: {
        screen_ab_exp_variant:
          baseplans.length === 1
            ? 'PACKAGE_2_v1'
            : abExperiment?.abExpVariant ?? '',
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
      },
    });
  };

  const timerStatus = useRef('active');
  const onPressTimerButton = () => {
    if (isTimerFinish) {
      callEventForCloseOrExpire(true);
      onPressClose();
    } else {
      if (userPressClaimNow.current) timerStatus.current = 'disabled';
      userPressClaimNow.current = true;
      setRemoveTimer(true);
      setIsTimerFinish(false);
      onPressBuyButton();
    }
  };

  const onOfferExpired = () => {
    if (!userPressClaimNow.current && !isTimerFinish) {
      callEventForCloseOrExpire(false);
      setIsTimerFinish(true);
    }
  };

  const singlePlanUpsellView = (
    <View style={styles.singlePlanUpsellWrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onPressClose} />
      <Pressable onPress={onPressClose}>
        <FastImage
          resizeMode="contain"
          source={require('@images/shortcut/half_rays.webp')}
          style={styles.halfRays}
        />
      </Pressable>
      <View style={styles.singlePlanInside}>
        <LinearGradient
          colors={['#000000', '#061928']}
          style={styles.singlePlanGradientBg}
        />
        <FastImage
          resizeMode="contain"
          source={require('@images/shortcut/just_for_you.webp')}
          style={styles.justForYou}
        />
        <HighlightedText
          color={colors.background.tidalGreen}
          colorVariant="h3"
          coloredWords={highlightedText}
          normalColor={colors.background.arcticBlue}
          style={styles.infoText}
          text={isTimerFinish ? 'Offer expired' : bHeader}
          variant="b-ultra"
        />
        <View style={styles.singlePlanBottom}>
          <View style={{ paddingTop: 8, gap: 8 }}>
            {!isTimerFinish && (
              <LinearGradient
                colors={['#03253A', '#093B5D']}
                style={styles.singlePlanGradientBg}
              />
            )}
            {!isTimerFinish && (
              <HighlightedText
                color={colors.background.tidalGreen}
                colorVariant="b-ultra"
                coloredWords={singlePlanHighlightedText}
                normalColor={colors.background.arcticBlue}
                style={styles.infoText}
                text={buttonLabel}
                variant="b1"
              />
            )}
            <View>
              <TimerPrimaryButton
                label={isTimerFinish ? 'Close' : 'Claim now'}
                progressDuration={removeTimer ? undefined : OFFER_TIMER}
                variant="blueDiv"
                icon={
                  <FastImage
                    source={require('@images/shortcut/shortcut_blue.webp')}
                    style={styles.shortcutBlue}
                  />
                }
                onPress={onPressTimerButton}
                onTick={(timeLeft) => setDisplayTime(timeLeft)}
                onTimerEnd={onOfferExpired}
              />
            </View>
          </View>
          <Show when={!removeTimer && !isTimerFinish}>
            <StyledText style={styles.expiring} variant="c1-m">
              {`Expiring in ${displayTime} sec`}
            </StyledText>
          </Show>
        </View>
      </View>
    </View>
  );

  return (
    <>
      <Show fallback={singlePlanUpsellView} when={baseplans.length > 1}>
        <View style={styles.wrapper}>
          <Pressable style={styles.backgroundWrapper} onPress={onPressClose} />
          <View style={styles.bottomContainer}>
            <View>
              <FastImage source={{ uri: bgUrl }} style={styles.headerImage} />
              <Pressable style={styles.crossIcon} onPress={onPressClose}>
                <CrossIcon
                  color={colors.common.white}
                  size={16}
                  strokeWidth={2}
                />
              </Pressable>
              <View style={styles.shortcutIconWrap}>
                <FastImage
                  source={require('@images/shortcut/shortcut-Icon.webp')}
                  style={styles.shortcutIcon}
                />
                <Show when={discountText.length > 0}>
                  <StyledText style={styles.discountLabel} variant="h2">
                    {discountText}
                  </StyledText>
                </Show>
              </View>
            </View>
            <View style={styles.buttonWrap}>
              <HighlightedText
                backgroundColor={colors.greenShades.gShadesGreen_8}
                color={colors.primary.blueShadesBlue_4}
                colorVariant="h3"
                coloredWords={highlightedText}
                style={styles.infoText}
                text={headerText}
                variant="b-ultra"
              />
              <Show when={baseplans.length > 1}>
                <PlanSection
                  baseplans={baseplans}
                  selectedPlan={selectedBasePlan}
                  onClickPlan={onClickPlan}
                />
              </Show>
              <PrimaryButton
                isLoading={loading}
                label={buttonLabel}
                onPress={onPressBuyButton}
              />
            </View>
          </View>
        </View>
      </Show>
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

const PlanSection = ({
  baseplans,
  selectedPlan,
  onClickPlan,
}: PlanSectionProps) => {
  const renderedPlans = baseplans.map((item) => {
    const isItemSelected =
      selectedPlan?.basePlanIdentifier === item.basePlanIdentifier;
    return (
      <View key={item.basePlanIdentifier} style={styles.priceCardWrap}>
        <PriceCard
          discountPercentage={item.discountPercentage}
          flow="pricing"
          groupType={item.groupType}
          isSelected={isItemSelected}
          plan={item}
          setButtonLabel={onClickPlan}
          type={item.type}
        />
        <Show when={item.isPopular}>
          <View style={styles.popularWrapper}>
            <PopularChip />
          </View>
        </Show>
      </View>
    );
  });
  return (
    <View>
      <ScrollView
        bounces
        horizontal
        contentContainerStyle={styles.pricingWrapper}
        showsHorizontalScrollIndicator={false}
      >
        <View style={styles.plansWrapper}>{renderedPlans}</View>
      </ScrollView>
    </View>
  );
};

export default ShortcutDropOff;
