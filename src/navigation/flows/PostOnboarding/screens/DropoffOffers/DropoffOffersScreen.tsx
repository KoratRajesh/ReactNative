import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  useDerivedValue,
} from 'react-native-reanimated';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  AppState,
  AppStateStatus,
  Keyboard,
  Linking,
  Modal,
  Platform,
  Pressable,
  View,
} from 'react-native';
import { HighlightedText, PrimaryButton, StyledText } from '@components';
import {
  FlowScreenProductsResponse,
  ProductDetails,
  PurchaseDropOffPayload,
} from '@api/v1/products/types';
import { colors } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useFetchSingleFlowProducts,
  useOfferLimitMutation,
  usePurchaseDropOffMutation,
} from '@hooks';
import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { PriceCardInfoProps, Props } from './types';
import { debounce } from '@utils';
import { getProducts } from 'react-native-iap';
import { useFocusEffect } from '@react-navigation/native';
import {
  generatePlanLabelInfoForFlow,
  getMetricsFromLabel,
  getUniqueSkusForFlow,
} from '../Monetization/utils';
import { useOfferUtils, usePurchaseHandler } from '../Monetization/hooks';
import {
  LoaderModal,
  PaymentErrorModal,
  PaymentPendingModal,
  PaymentSuccessWithInfoModal,
} from '../Monetization/screens/Pricing/components';
import styles from './styles';
import { PurchasableGroupTypes } from '@types';

const DropoffOffersScreen = ({ navigation, route }: Props) => {
  //TODO:==> update this
  const { data: products } = useFetchSingleFlowProducts({
    flowName: ProductFlow.ExhaustionFlowCompliment,
  });
  const { offerSignatures } = useOfferUtils({
    flowName: ProductFlow.ExhaustionFlowCompliment,
  });

  const isIosSubscriptionOffersEnabled = useMemo(() => {
    if (Platform.OS === 'android') return true;
    return products?.data.isIosSubscriptionOffersEnabled ?? false;
  }, [products?.data.isIosSubscriptionOffersEnabled]);

  const purchaseProducts: FlowScreenProductsResponse | null = useMemo(() => {
    const flowDetails =
      products?.data?.flowDetails?.[ProductFlow.ExhaustionFlowCompliment] ?? [];
    return flowDetails[0] ?? null;
  }, [products]);

  const abExperiment = useMemo(() => {
    return purchaseProducts?.abExperiment;
  }, [purchaseProducts?.abExperiment]);

  const { mutateAsync: markOfferAsReadMutation } = useOfferLimitMutation({});

  const firstTimeRef = useRef(true);

  // Reference to the success animation
  // const successLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the error animation
  const errorLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the pending animation
  const pendingLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the loader animation
  const loaderLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to check if the user has purchased
  const purchasedRef = useRef(false);

  const surpriseRef = useRef<AnimatedLottieView>(null);
  const introLottieRef = useRef<AnimatedLottieView>(null);

  const [selectedBasePlan, setSelectedBasePlan] = useState<ProductDetails>();
  const [buttonLabel, setButtonLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);

  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
  const [errorModalVisivle, setErrorModalVisivle] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [errorCode, setErrorCode] = useState<string>();

  const [successModalVisivle, setSuccessModalVisivle] = useState(false);
  const openSuccessModal = useCallback(() => setSuccessModalVisivle(true), []);
  // const closeSuccessModal = useCallback(
  //   () => setSuccessModalVisivle(false),
  //   []
  // );
  console.log(successModalVisivle);
  const [successWithInfoModalVisible, setSuccessWithInfoModalVisible] =
    useState(false);
  // const openSuccessWithInfoModal = useCallback(
  //   () => setSuccessWithInfoModalVisible(true),
  //   []
  // );
  const closeSuccessWithInfoModal = useCallback(
    () => setSuccessWithInfoModalVisible(false),
    []
  );

  const onPressSuccessModalActionButton = () => {
    closeSuccessWithInfoModal();
    setTimeout(() => {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }, 200);
  };

  const baseplans = useMemo(() => {
    return purchaseProducts?.productDetails ?? [];
  }, [purchaseProducts?.productDetails]);

  const handlePopularBasePlan = useCallback(
    (baseplan: ProductDetails) => {
      if (baseplan.isPopular) {
        setSelectedBasePlan(baseplan);
        const { label } = generatePlanLabelInfoForFlow(
          baseplan,
          route.params.groupType !== 'SUBSCRIPTION',
          route.params.groupType
        );
        setButtonLabel(label);
      }
    },
    [route.params.groupType]
  );

  const handleInitialSelection = useCallback(() => {
    if (baseplans.length > 0) {
      baseplans.forEach((plan) => {
        handlePopularBasePlan(plan);
      });
    }
  }, [baseplans, handlePopularBasePlan]);

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      // if (route.params.onSuccess) {
      //   route.params.onSuccess(
      //     'SUBSCRIPTION',
      //     `You bought ${buttonLabel.slice(4)}`,
      //     purchasedRef.current
      //   );
      // }
      navigation.goBack();
    }
  }, [navigation]);

  const markOfferLimit = useCallback(async () => {
    if (route.params.matchId > 0) {
      await markOfferAsReadMutation({
        offer_group_name: 'PREMIUM_OFFERS',
        matchId: route.params.matchId,
      });
    }
  }, [markOfferAsReadMutation, route.params.matchId]);

  const logErrorEvents = useCallback(
    (eventName: string, properties?: Record<string, string>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PurchaseOfferFailedPopup,
        eventName,
        properties: properties
          ? {
              ...properties,
              source: route.params.source,
              price: selectedBasePlan?.price ?? 0,
            }
          : {
              source: route.params.source,
              price: selectedBasePlan?.price ?? 0,
            },
      });
    },
    [route.params.source, selectedBasePlan?.price]
  );

  const logPurchaseScreenEvents = useCallback(
    (eventName: string, properties?: Record<string, string | number>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PremiumOfferScreen,
        eventName,
        properties: properties
          ? {
              source: route.params.source,
              price: selectedBasePlan?.price ?? 0,
              ...properties,
            }
          : {
              price: selectedBasePlan?.price ?? 0,
              source: route.params.source,
            },
      });
    },
    [route.params.source, selectedBasePlan?.price]
  );

  // const onClickPlan = useCallback(
  //   (plan: ProductDetails, label: string) => {
  //     const { validityCount, validityType } = getMetricsFromLabel(label);
  //     setSelectedBasePlan(plan);
  //     setButtonLabel(label);
  //     logPurchaseScreenEvents('Option Selected', {
  //       validityCount,
  //       validityType,
  //       groupType: 'SUBSCRIPTION',
  //       product_sku_id: plan.productSkuId,
  //       base_pkan_identifier: plan.basePlanIdentifier,
  //       price: plan?.price ?? 0,
  //     });
  //   },
  //   [logPurchaseScreenEvents]
  // );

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
        const otherUserId = route.params.matchId;
        const dropOffPayload: PurchaseDropOffPayload = {
          drop_off_type,
          flow_name: ProductFlow.PurchaseDropOffFlow,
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
          source_name: route.params.source ?? '',
          time_spent_ms,
        };
        if (otherUserId) {
          dropOffPayload.other_user_id = otherUserId;
        }
        if (!isPaymentInPending.current) {
          markPurchaseDropoff({ payload: dropOffPayload });
        }
      }
    },
    [
      markPurchaseDropoff,
      purchaseProducts?.screenName,
      route.params.matchId,
      route.params.source,
      selectedBasePlan,
      totalBackgroundTime,
    ]
  );

  useEffect(() => {
    setTimeout(() => Keyboard.dismiss(), 500);
  }, []);

  useEffect(() => {
    const navListener = navigation.addListener('beforeRemove', () => {
      if (!purchasedRef.current) {
        callPurchaseDropOffAPI({ fromClose: true });
      }
    });

    return navListener;
  }, [callPurchaseDropOffAPI, navigation]);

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
      stopLoading();
      if (!error) return;
      isPaymentInPending.current = pending;
      debouncedDropOff(errorCode);
      if (pending) {
        setPendingModalVisivle(true);
        logErrorEvents('Payment pending', {
          groupType: 'SUBSCRIPTION',
          reason: error ?? '',
          errorCode,
        });
        purchasedRef.current = true;
        return;
      }

      setErrorMessage(error);
      setErrorCode(errorCode);
      logErrorEvents('Appeared', {
        groupType: 'SUBSCRIPTION',
        reason: error ?? '',
        errorCode,
      });

      if (errorCode !== 'E_USER_CANCELLED') {
        setErrorModalVisivle(true);
        purchasedRef.current = true;
      } else {
        setErrorModalVisivle(false);
        setErrorMessage(undefined);
        setErrorCode(undefined);
      }
    },
    [debouncedDropOff, logErrorEvents, stopLoading]
  );
  // const onSuccessAnimationFinish = () => {
  //   closeSuccessModal();
  //   navigateToPrevScreen();
  // };

  const onSuccess = useCallback(async () => {
    purchasedRef.current = true;

    stopLoading();
    openSuccessModal();
  }, [openSuccessModal, stopLoading]);

  useEffect(() => {
    if (purchaseProducts) {
      const uniqueSkus = getUniqueSkusForFlow([purchaseProducts]);
      getProducts({ skus: uniqueSkus.consumable });
    }
  }, [purchaseProducts]);

  const { initiatePurchase, initiateSubscription } = usePurchaseHandler(
    {
      baseplanId: selectedBasePlan?.basePlanIdentifier ?? '',
      skuId: selectedBasePlan?.productSkuId ?? '',
      skuType: selectedBasePlan?.type ?? '',
    },
    'offer',
    onSuccess,
    onError,
    route.params.source
  );

  const onPressPurchase = useCallback(() => {
    const { validityCount, validityType } = getMetricsFromLabel(buttonLabel);

    const productSkuId = selectedBasePlan?.productSkuId ?? '';
    const basePlanIdentifier = selectedBasePlan?.basePlanIdentifier ?? '';
    const offerIdentifier = selectedBasePlan?.offerIdentifier;

    logPurchaseScreenEvents('Buy Button', {
      groupType: selectedBasePlan?.groupType ?? '',
      validityCount,
      validityType,
      product_sku_id: productSkuId,
      base_pkan_identifier: basePlanIdentifier,
    });
    if (selectedBasePlan?.type === 'SUBSCRIPTION') {
      const isOffer = selectedBasePlan?.isOffer;
      if (isOffer && isIosSubscriptionOffersEnabled && Platform.OS === 'ios') {
        const offerCode = selectedBasePlan?.offerCode;
        const offerType = selectedBasePlan?.offerType;

        if (offerType === 'CUSTOM_CODE' && offerCode) {
          Linking.openURL(
            `https://apps.apple.com/redeem/?ctx=offercodes&id=1551217274&code=${offerCode}`
          );
        } else if (
          offerType === 'PROMOTIONAL' &&
          offerIdentifier &&
          offerSignatures
        ) {
          const iosOfferDetails = offerSignatures[offerIdentifier];
          startLoading();
          initiateSubscription(
            productSkuId,
            basePlanIdentifier,
            offerIdentifier,
            iosOfferDetails
          );
        }
      } else {
        startLoading();
        initiateSubscription(
          productSkuId,
          basePlanIdentifier,
          offerIdentifier,
          undefined
        );
      }
    } else {
      startLoading();
      initiatePurchase(productSkuId);
    }
  }, [
    buttonLabel,
    selectedBasePlan?.groupType,
    selectedBasePlan?.offerCode,
    selectedBasePlan?.type,
    selectedBasePlan?.productSkuId,
    selectedBasePlan?.basePlanIdentifier,
    selectedBasePlan?.offerIdentifier,
    selectedBasePlan?.isOffer,
    selectedBasePlan?.offerType,
    logPurchaseScreenEvents,
    startLoading,
    initiatePurchase,
    offerSignatures,
    isIosSubscriptionOffersEnabled,
    initiateSubscription,
  ]);

  useEffect(() => {
    if (firstTimeRef.current) {
      markOfferLimit();
      AnalyticsManager.logEvent({
        eventType: EventEnum.PremiumOfferScreen,
        eventName: 'Screen Opened',
        properties: {
          source: route.params.source,
        },
      });
      firstTimeRef.current = false;
    }
  }, [markOfferLimit, route.params.source]);

  useEffect(() => {
    handleInitialSelection();
  }, [handleInitialSelection]);

  // const mappedGroupType =
  //   route.params.groupType === 'SUPERLIKE' ? 'SUPERVIBE' : 'COMPLIMENT';
  // const LABELS: Record<string, string> = {
  //   COMPLIMENT: 'Compliment',
  //   SUPERLIKE: 'Supervibe',
  //   SUPERVIBE: 'Supervibe',
  // };
  // const getLabel = (groupType: string) => LABELS[groupType] ?? groupType;
  // const screenTypeInfo = selectedBasePlan?.items.find(
  //   (item) => item.name === mappedGroupType
  // );
  // const label = getLabel(route.params.groupType);

  const highlightedWords = ['Supervibes', 'Compliment'];
  const title =
    route.params.groupType === 'SUPERLIKE'
      ? `Get Supervibes and send one to her!`
      : 'Send a Compliment to make an impression';

  const surpriseAnimationFinishRef = useRef(false);
  const onTapOutside = () => {
    if (!surpriseAnimationFinishRef.current) return;
    navigateToPrevScreen();
  };
  const currentGroupType: PurchasableGroupTypes = 'COMPLIMENT';

  const validateCount = (count: string) => {
    return count === 'inf' ? '\u221E' : count;
  };

  const flip = useSharedValue(0); // 0 = front, 1 = back
  const duration = 600;

  // If flag is false => immediately show back card
  useEffect(() => {
    if (!route.params.showSurpeise) {
      surpriseAnimationFinishRef.current = true;
      flip.value = 1; // instantly show Card 2
    }
  }, [flip, route.params.showSurpeise]);

  const flipCard = () => {
    flip.value = withTiming(flip.value === 0 ? 1 : 0, { duration });
    setTimeout(() => {
      introLottieRef.current?.play();
      surpriseAnimationFinishRef.current = true;
    }, 600);
  };

  const onPressCard = (plan: ProductDetails) => {
    if (loading) return;
    AnalyticsManager.logEvent({
      eventType: EventEnum.PremiumOfferScreen,
      eventName: 'Option Selected',
      properties: {
        option: plan.validityType,
        screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
        screen_ab_exp_name: abExperiment?.abExpName ?? '',
        screen_ab_platform: abExperiment?.abPlatform ?? '',
        product_ab_exp_variant: plan?.abExperiment?.abExpVariant ?? '',
        product_ab_exp_name: plan?.abExperiment?.abExpName ?? '',
        product_ab_platform: plan?.abExperiment?.abPlatform ?? '',
        price: plan?.price ?? 0,
      },
    });
    setSelectedBasePlan(plan);
  };

  const renderedProducts = purchaseProducts?.productDetails?.map((plan) => {
    return (
      <PriceInfoCard
        key={plan.basePlanIdentifier}
        duration={plan.label}
        offerPrice={plan.price}
        originalPrice={plan.priceBeforeDiscount}
        title={validateCount(plan.labelCount)}
        isSelected={
          selectedBasePlan?.basePlanIdentifier === plan.basePlanIdentifier
        }
        onPressCard={() => {
          onPressCard(plan);
        }}
      />
    );
  });

  const onAnimationFinish = () => {
    flipCard();
  };
  const backPointer = useDerivedValue(() =>
    flip.value === 1 ? 'auto' : 'none'
  );

  const frontPointer = useDerivedValue(() =>
    flip.value === 0 ? 'auto' : 'none'
  );

  const frontStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flip.value, [0, 1], [0, 180]);
    const opacity = interpolate(flip.value, [0, 0.5, 1], [1, 0, 0]);
    return {
      transform: [{ rotateY: `${rotateY}deg` }],
      opacity,
      pointerEvents: frontPointer.value, // 👈 IMPORTANT
    };
  });

  const backStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flip.value, [0, 1], [180, 360]);
    const opacity = interpolate(flip.value, [0, 0.5, 1], [0, 0, 1]);

    return {
      transform: [{ rotateY: `${rotateY}deg` }],
      opacity,
      pointerEvents: backPointer.value, // 👈 IMPORTANT
    };
  });

  // const frontStyle = useAnimatedStyle(() => {
  //   const rotateY = interpolate(flip.value, [0, 1], [0, 180]);
  //   const opacity = interpolate(flip.value, [0, 0.5, 1], [1, 0, 0]);
  //   return {
  //     transform: [{ rotateY: `${rotateY}deg` }],
  //     opacity,
  //   };
  // });

  // const backStyle = useAnimatedStyle(() => {
  //   const rotateY = interpolate(flip.value, [0, 1], [180, 360]);
  //   const opacity = interpolate(flip.value, [0, 0.5, 1], [0, 0, 1]);
  //   return {
  //     transform: [{ rotateY: `${rotateY}deg` }],
  //     opacity,
  //   };
  // });

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgOverelay} onPress={onTapOutside} />
      <Animated.View style={[styles.innerWrapper, backStyle]}>
        <View style={styles.headerView}>
          <FastImage
            resizeMode="cover"
            source={require('@assets/images/common/tmp1.webp')}
            style={styles.headerBgImage}
          />
          <AnimatedLottieView
            ref={introLottieRef}
            autoPlay={false}
            cacheComposition={false}
            loop={false}
            source={require('@lottie/Onboarding/sparkles.json')}
            style={styles.introLottie}
          />
          <FastImage
            resizeMode="cover"
            source={require('@assets/images/common/tmp2.webp')}
            style={styles.headerBgImage}
          />
          <FastImage
            resizeMode="contain"
            source={require('@assets/images/common/tmp3.webp')}
            style={styles.offImage}
          />
        </View>
        <View style={styles.bottomWrapper}>
          <HighlightedText
            exactMatch
            color={colors.primary.blueShadesBlue_4}
            coloredWords={highlightedWords}
            style={styles.text}
            text={title}
          />
          <View style={styles.plansWrap}>{renderedProducts}</View>
          <View style={styles.buttonWrapper}>
            <PrimaryButton
              isDisabled={loading || selectedBasePlan?.isDisabled}
              isLoading={loading}
              label={buttonLabel}
              onPress={onPressPurchase}
            />
          </View>
        </View>
      </Animated.View>
      {route.params.showSurpeise ? (
        <Animated.View style={[styles.card1Wrap, frontStyle]}>
          <FastImage
            resizeMode="cover"
            source={require('@assets/images/common/tmp1.webp')}
            style={styles.headerBgImage}
          />
          <AnimatedLottieView
            ref={surpriseRef}
            autoPlay
            cacheComposition={false}
            loop={false}
            source={require('@lottie/meme-preference-results/analysing.json')}
            style={styles.introLottie}
            onAnimationFinish={onAnimationFinish}
          />
          <FastImage
            resizeMode="cover"
            source={require('@assets/images/common/tmp2.webp')}
            style={styles.headerBgImage}
          />
        </Animated.View>
      ) : null}
      {/* pending modal */}
      <PaymentPendingModal
        ref={pendingLottieRef}
        isModalVisible={pendingModalVisivle}
        onShow={() => pendingLottieRef.current?.play()}
        onClose={() => {
          logErrorEvents('Pending, okay button', {
            groupType: 'SUBSCRIPTION',
          });
          setPendingModalVisivle(false);
          setErrorMessage(undefined);
        }}
      />
      {/* error modal */}
      <PaymentErrorModal
        ref={errorLottieRef}
        errorMessage={errorMessage as string}
        isModalVisible={errorModalVisivle}
        label="Retry"
        onShow={() => errorLottieRef.current?.play()}
        onClose={() => {
          logErrorEvents('Retry Button', {
            groupType: 'SUBSCRIPTION',
            reason: errorMessage as string,
            errorCode: errorCode ?? '',
          });
          setErrorModalVisivle(false);
          setErrorMessage(undefined);
        }}
      />

      {/* success modal */}
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={successWithInfoModalVisible}
      >
        <PaymentSuccessWithInfoModal
          groupType={currentGroupType ?? ''}
          onPressFooterButton={onPressSuccessModalActionButton}
        />
      </Modal>
      {/* <Modal
        transparent
        animationType="fade"
        visible={successModalVisivle}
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
    </View>
  );
};

export default DropoffOffersScreen;

const PriceInfoCard = ({
  title,
  duration,
  isSelected,
  offerPrice,
  originalPrice,
  onPressCard,
}: PriceCardInfoProps) => {
  return (
    <Pressable
      style={[styles.planCardWrap, isSelected && styles.planCardSelected]}
      onPress={onPressCard}
    >
      <View style={styles.planInfoTop}>
        <StyledText style={styles.vempireText} variant="h2">
          {title}
        </StyledText>
        <StyledText style={styles.offeringTitle} variant="c1-m">
          {duration}
        </StyledText>
      </View>
      <View style={styles.planInfBottom}>
        <StyledText style={styles.blueText} variant="h2">
          {`₹${offerPrice}`}
        </StyledText>
        <StyledText style={styles.priceCardOriginalPrice} variant="c1">
          {`₹${originalPrice}`}
        </StyledText>
      </View>
    </Pressable>
  );
};
