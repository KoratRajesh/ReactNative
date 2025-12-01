import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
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
  Modal,
  Platform,
  Pressable,
  View,
} from 'react-native';
import { HighlightedText, PrimaryButton, Show, StyledText } from '@components';
import {
  FlowScreenProductsResponse,
  ProductDetails,
  PurchaseDropOffPayload,
} from '@api/v1/products/types';
import { colors } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useAppAssets,
  useInterventionQueue,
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
import { usePurchaseHandler } from '../Monetization/hooks';
import {
  LoaderModal,
  PaymentErrorModal,
  PaymentPendingModal,
  PaymentSuccessWithInfoModal,
} from '../Monetization/screens/Pricing/components';
import styles from './styles';
import { PurchasableGroupTypes } from '@types';

const DropoffOffersScreen = ({ navigation, route }: Props) => {
  const { dropoffType, showSurpeise, screenDetails } = route.params;
  const dropoffConfig: Record<
    string,
    { flow: string; group: PurchasableGroupTypes }
  > = {
    superlike: {
      flow: ProductFlow.SuperlikePurchaseDropOffOffer,
      group: 'SUPERLIKE',
    },
    shortcut_profile: {
      flow: ProductFlow.ShortcutDropOffFlow,
      group: 'SHORTCUT_PROFILE',
    },
    compliment: {
      flow: ProductFlow.ComplimentPurchaseDropOffOffer,
      group: 'COMPLIMENT',
    },
    two_x_memes: {
      flow: ProductFlow.TwoXMemesPurchaseDropOffOffer,
      group: 'TWO_X_MEMES',
    },
    poke: { flow: ProductFlow.PokePurchaseDropOffOffer, group: 'POKE' },
  };
  const config = dropoffConfig[dropoffType] || {
    flow: ProductFlow.ComplimentPurchaseDropOffOffer,
    group: 'COMPLIMENT',
  };
  const flowName = config.flow;
  const groupType = config.group;

  const purchaseProducts: FlowScreenProductsResponse | null = useMemo(() => {
    const flowDetails = screenDetails?.flowDetails?.[flowName] ?? [];
    return flowDetails[0] ?? null;
  }, [flowName, screenDetails?.flowDetails]);

  const headerText: string = useMemo(() => {
    return purchaseProducts.templateDetails.headerText ?? '';
  }, [purchaseProducts.templateDetails.headerText]);
  const headerBgUrl = purchaseProducts?.templateDetails?.otherMeta?.bgUrl ?? '';
  const heroLottie =
    purchaseProducts?.templateDetails?.otherMeta?.heroLottie ?? '';
  const offerSticker =
    purchaseProducts?.templateDetails?.otherMeta?.offerSticker ?? '';

  const baseplans = useMemo(() => {
    return purchaseProducts?.productDetails ?? [];
  }, [purchaseProducts?.productDetails]);

  // const isIosSubscriptionOffersEnabled = useMemo(() => {
  //   if (Platform.OS === 'android') return true;
  //   return screenDetails?.isIosSubscriptionOffersEnabled ?? false;
  // }, [screenDetails?.isIosSubscriptionOffersEnabled]);

  const abExperiment = useMemo(() => {
    return purchaseProducts?.abExperiment;
  }, [purchaseProducts?.abExperiment]);

  // const { mutateAsync: markOfferAsReadMutation } = useOfferLimitMutation({});
  const firstTimeRef = useRef(true);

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

  const [successWithInfoModalVisible, setSuccessWithInfoModalVisible] =
    useState(false);

  const { processNextIntervention } = useInterventionQueue();
  const onPressSuccessModalActionButton = () => {
    setSuccessWithInfoModalVisible(false);
    setTimeout(() => {
      if (navigation.canGoBack()) {
        navigation.goBack();
        processNextIntervention();
      }
    }, 200);
  };

  // Payment Success Popup V2 :
  // "offer_type : abandon_cart / d10_offer
  // source : supervibe_purchase_drop_off_offer / compliment_purchase_drop_off_offer / poke_purchase_drop_off_offer / shortcut_purchase_drop_off_offer / 2x_memes_purchase_drop_off_offer
  // drop_off_type : purchase_screen / popular_profile_clicked / ai_compliment_generated / send_poke_clicked / 2x_profiles_exhaustion_card "
  // screen_ab_exp_variant //screen_ab_product_variant

  const hapticFire = useRef(false);
  useEffect(() => {
    if (hapticFire.current) return;
    hapticFire.current = true;
    setTimeout(() => {
      if (Platform.OS === 'ios') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }
    }, 100);
  }, []);

  useEffect(() => {
    if (showSurpeise) {
      setTimeout(() => {
        surpriseRef.current?.play();
      }, 800);
    }
  }, [showSurpeise]);

  const handlePopularBasePlan = useCallback((baseplan: ProductDetails) => {
    if (baseplan.isPopular) {
      setSelectedBasePlan(baseplan);
      const { label } = generatePlanLabelInfoForFlow(
        baseplan,
        baseplan.groupType !== 'SUBSCRIPTION',
        baseplan.groupType
      );
      setButtonLabel(label);
    }
  }, []);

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
      processNextIntervention();
    }
  }, [navigation, processNextIntervention]);

  // const markOfferLimit = useCallback(async () => {
  //   if (matchId > 0) {
  //     await markOfferAsReadMutation({
  //       offer_group_name: 'PREMIUM_OFFERS',
  //       matchId: matchId,
  //     });
  //   }
  // }, [markOfferAsReadMutation, matchId]);

  const logErrorEvents = useCallback(
    (eventName: string, properties?: Record<string, string>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PurchaseOfferFailedPopup,
        eventName,
        properties: properties
          ? {
              ...properties,
              // source: source,
              price: selectedBasePlan?.price ?? 0,
            }
          : {
              // source: source,
              price: selectedBasePlan?.price ?? 0,
            },
      });
    },
    [selectedBasePlan?.price]
  );

  const logPurchaseScreenEvents = useCallback(
    (eventName: string, properties?: Record<string, string | number>) => {
      const commonProps = {
        screen,
        // source: source,
        // offerType,
        screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
        screen_ab_exp_name: abExperiment?.abExpName ?? '',
        screen_ab_platform: abExperiment?.abPlatform ?? '',
        // gratification_visible: groupTypeChatCount > 0,
        // match_count: groupTypeChatCount,
        price: selectedBasePlan?.price ?? 0,
      };
      //sourse name: purchase dropoff offer
      AnalyticsManager.logEvent({
        eventType: EventEnum.DropOffOfferScreen,
        eventName,
        properties: { ...commonProps, ...(properties ?? {}) },
      });
    },
    [
      abExperiment?.abExpName,
      abExperiment?.abExpVariant,
      abExperiment?.abPlatform,
      selectedBasePlan?.price,
      // source,
    ]
  );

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
        // const otherUserId = route.params.matchId;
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
          source_name: '',
          time_spent_ms,
        };
        // if (otherUserId) {
        //   dropOffPayload.other_user_id = otherUserId;
        // }
        if (!isPaymentInPending.current) {
          markPurchaseDropoff({ payload: dropOffPayload });
        }
      }
    },
    [
      markPurchaseDropoff,
      purchaseProducts?.screenName,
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

  const onSuccess = useCallback(async () => {
    purchasedRef.current = true;
    stopLoading();
    setSuccessWithInfoModalVisible(true);
  }, [stopLoading]);

  useEffect(() => {
    if (purchaseProducts) {
      const uniqueSkus = getUniqueSkusForFlow([purchaseProducts]);
      getProducts({ skus: uniqueSkus.consumable });
    }
  }, [purchaseProducts]);

  const { initiatePurchase } = usePurchaseHandler(
    {
      baseplanId: selectedBasePlan?.basePlanIdentifier ?? '',
      skuId: selectedBasePlan?.productSkuId ?? '',
      skuType: selectedBasePlan?.type ?? '',
    },
    'offer',
    onSuccess,
    onError
  );

  const onPressPurchase = useCallback(() => {
    const { validityCount, validityType } = getMetricsFromLabel(buttonLabel);

    const productSkuId = selectedBasePlan?.productSkuId ?? '';
    const basePlanIdentifier = selectedBasePlan?.basePlanIdentifier ?? '';
    // const offerIdentifier = selectedBasePlan?.offerIdentifier;

    logPurchaseScreenEvents('Buy Button', {
      groupType: selectedBasePlan?.groupType ?? '',
      validityCount,
      validityType,
      product_sku_id: productSkuId,
      base_pkan_identifier: basePlanIdentifier,
      //   "offer_type : abandon_cart / d10_offer
      // product_type : Supervibe / Compliment / Poke / Shortcut / 2x Memes
      // drop_off_type : purchase_screen / popular_profile_clicked / ai_compliment_generated / send_poke_clicked / 2x_profiles_exhaustion_card
      // visible_options (visible options)
      // selected_option (selected option)"
      // screen_ab_exp_variant //screen_ab_product_variant
    });
    if (selectedBasePlan?.type === 'SUBSCRIPTION') {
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
  }, [
    buttonLabel,
    selectedBasePlan?.groupType,
    selectedBasePlan?.type,
    selectedBasePlan?.productSkuId,
    selectedBasePlan?.basePlanIdentifier,
    logPurchaseScreenEvents,
    startLoading,
    initiatePurchase,
  ]);

  // useEffect(() => {
  //   if (firstTimeRef.current) {
  //     markOfferLimit();
  //     AnalyticsManager.logEvent({
  //       eventType: EventEnum.DropOffOfferScreen,
  //       eventName: 'Screen Opened',
  //       properties: {
  //         source: route.params.source,
  //       },
  //     });
  //     firstTimeRef.current = false;
  //   }
  // }, [markOfferLimit, route.params.source]);

  useEffect(
    () => {
      if (firstTimeRef.current) {
        // AnalyticsManager.logEvent({
        //   eventType: EventEnum.DropOffOffer,
        //   eventName: 'Offer Triggered',
        //   properties: {
        // screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
        // screen_ab_exp_name: abExperiment?.abExpName ?? '',
        // screen_ab_platform: abExperiment?.abPlatform ?? '',
        // source: flowName,
        // options: shortcutPlanOptions,
        //   "offer_type : abandon_cart / d10_offer
        // product_type : Supervibe / Compliment / Poke / Shortcut / 2x Memes
        // drop_off_type : purchase_screen / popular_profile_clicked / ai_compliment_generated / send_poke_clicked / 2x_profiles_exhaustion_card
        // option (visible options)"
        // screen_ab_exp_variant //screen_ab_product_variant
        //   },
        // });
        firstTimeRef.current = false;
      }
    },
    [
      // abExperiment?.abExpName,
      // abExperiment?.abExpVariant,
      // abExperiment?.abPlatform,
      // flowName,
      // shortcutPlanOptions,
    ]
  );

  useEffect(() => {
    handleInitialSelection();
  }, [handleInitialSelection]);

  const highlightedWords = [];
  // const title =
  //   groupType === 'SUPERLIKE'
  //     ? `LIMITED OFFER: Get it now or miss out! `
  //     : groupType === 'POKE'
  //     ? 'Low prices ⬇️ High match chances ⬆️'
  //     : groupType === 'SHORTCUT_PROFILE'
  //     ? 'Grab this offer to see more profiles instantly'
  //     : groupType === 'TWO_X_MEMES'
  //     ? 'We made it easier to see more profiles'
  //     : 'We want you to impress her!';

  // const lottieAnimation =
  //   groupType === 'SUPERLIKE'
  //     ? require('@lottie/common/supervibe-drop-off.json')
  //     : groupType === 'POKE'
  //     ? require('@lottie/common/poke-drop-off.json')
  //     : groupType === 'SHORTCUT_PROFILE'
  //     ? require('@lottie/common/shortcut-drop-off.json')
  //     : groupType === 'TWO_X_MEMES'
  //     ? require('@lottie/common/twoX-meme-drop-off.json')
  //     : require('@lottie/common/compliment-drop-off.json');

  const surpriseAnimationFinishRef = useRef(false);
  const onTapOutside = () => {
    if (!surpriseAnimationFinishRef.current) return;
    navigateToPrevScreen();
  };
  const currentGroupType: PurchasableGroupTypes =
    dropoffType === 'compliment'
      ? 'COMPLIMENT'
      : dropoffType === 'superlike'
      ? 'SUPERLIKE'
      : dropoffType === 'poke'
      ? 'POKE'
      : dropoffType === 'shortcut_profile'
      ? 'SHORTCUT_PROFILE'
      : dropoffType === 'two_x_memes'
      ? 'TWO_X_MEMES'
      : 'COMPLIMENT';

  const validateCount = (count: string) => {
    return count === 'inf' ? '\u221E' : count;
  };

  const flip = useSharedValue(0); // 0 = front, 1 = back
  const duration = 600;
  // If flag is false => immediately show back card
  useEffect(() => {
    if (!showSurpeise) {
      surpriseAnimationFinishRef.current = true;
      flip.value = 1;
      introLottieRef.current?.play();
    }
  }, [flip, showSurpeise]);

  const onAnimationFinish = () => {
    setTimeout(() => {
      flip.value = withTiming(flip.value === 0 ? 1 : 0, { duration });
      setTimeout(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); //ios me medium
        introLottieRef.current?.play();
        surpriseAnimationFinishRef.current = true;
      }, 600);
    }, 750);
  };

  const backPointer = useDerivedValue(() =>
    flip.value === 1 ? 'auto' : 'none'
  );
  const frontPointer = useDerivedValue(() =>
    flip.value === 0 ? 'auto' : 'none'
  );
  const frontStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flip.value, [0, 1], [0, -180]);
    const opacity = interpolate(flip.value, [0, 0.5, 1], [1, 0, 0]);
    return {
      transform: [{ rotateY: `${rotateY}deg` }],
      opacity,
      pointerEvents: frontPointer.value,
    };
  });
  const backStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flip.value, [0, 1], [-180, -360]);
    const opacity = interpolate(flip.value, [0, 0.5, 1], [0, 0, 1]);
    return {
      transform: [{ rotateY: `${rotateY}deg` }],
      opacity,
      pointerEvents: backPointer.value,
    };
  });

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

  const onPressCard = (plan: ProductDetails) => {
    if (loading) return;
    AnalyticsManager.logEvent({
      eventType: EventEnum.DropOffOfferScreen,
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
        // "offer_type : abandon_cart / d10_offer
        // product_type : Supervibe / Compliment / Poke / Shortcut / 2x Memes
        // drop_off_type : purchase_screen / popular_profile_clicked / ai_compliment_generated / send_poke_clicked / 2x_profiles_exhaustion_card
        // visible_options (visible options)
        // selected_option (selected option)"
        // screen_ab_exp_variant //screen_ab_product_variant
      },
    });
    setSelectedBasePlan(plan);
  };

  const renderedProducts = baseplans?.map((plan) => {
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

  const { data: lotties } = useAppAssets({
    select: (data) => ({
      blueShimmer: data.lotties['blue-shimmer'],
    }),
  });

  const [shimmerCount, setShimmerCount] = useState(0);
  const onFinishButtonShimmer = () => {
    if (shimmerCount < 2) {
      setShimmerCount(shimmerCount + 1);
    }
  };

  const blueShimmerRef = useRef<AnimatedLottieView>(null);
  // const { data } = useUserDetailsQuery();
  const imageUrl =
    'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_bc7c595d-765a-4d3d-9e91-65c7fec6d2df.jpg';
  // (data && data.userMedia.length > 0 ? data.userMedia[0].photoUrl : '') ?? '';

  const onPressBuyButton = () => {};

  const singlePlanView = (
    <Animated.View style={[styles.singlePlanWrapper, backStyle]}>
      <LinearGradient
        colors={['#000000', '#0A273D']}
        style={styles.singlePlanGradient}
      />
      <View style={styles.raysWrap}>
        <FastImage
          resizeMode="cover"
          source={require('@images/common/rays-veritcally.webp')}
          style={styles.raysImageWrap}
        />
      </View>
      <View style={styles.userPicWithPrice}>
        <FastImage
          style={styles.profileImage}
          source={{
            uri: imageUrl,
          }}
        />
        <View style={styles.singlePlanTag}>
          <FastImage
            resizeMode="contain"
            source={require('@images/common/single-plan-ticket.webp')}
            style={styles.singlePlanTicket}
          />
          <StyledText style={styles.justText} variant="h3">
            JUST
          </StyledText>
          <StyledText style={styles.justPrice} variant="h3">
            ₹29
          </StyledText>
        </View>
      </View>
      <HighlightedText
        color={colors.background.tidalGreen}
        colorVariant="b-ultra"
        coloredWords={['Compliment']}
        normalColor={colors.typography.tDisabled}
        style={styles.infoText}
        text={'Get 1 Compliment and be seen first by <Aashi>!'}
        variant="b-ultra"
      />
      <View style={styles.singlePlanBottom}>
        <PrimaryButton
          label={'Get 1 Compliment for ₹29'}
          variant="white"
          onPress={onPressBuyButton}
        />
        <AnimatedLottieView
          ref={blueShimmerRef}
          // autoPlay={shimmerCount === 0}
          resizeMode="cover"
          source={{ uri: lotties?.blueShimmer ?? '' }}
          speed={0.3}
          style={styles.shimmarlottie}
          onAnimationFinish={onFinishButtonShimmer}
        />
      </View>
      <View style={styles.specialOfferTag}>
        <StyledText style={styles.specialOfferText} variant="c1-m">
          SPECIAL OFFER FOR YOU!
        </StyledText>
      </View>
    </Animated.View>
  );

  useEffect(() => {
    blueShimmerRef.current?.play();
  }, []);

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgOverelay} onPress={onTapOutside} />
      <Show fallback={singlePlanView} when={baseplans.length < 2}>
        <Animated.View style={[styles.innerWrapper, backStyle]}>
          <View style={styles.headerView}>
            <LinearGradient
              colors={['#5595C0', '#9AC4E0', '#C9E6FA']}
              style={styles.gradient}
            />
            <FastImage
              resizeMode="cover"
              source={{ uri: headerBgUrl }}
              style={styles.headerBgImage}
            />
            <View style={styles.unlockAnimationWrap}>
              <AnimatedLottieView
                ref={introLottieRef}
                autoPlay={false}
                cacheComposition={false}
                loop={false}
                source={{ uri: heroLottie }}
                speed={1.2}
                style={[
                  styles.introLottie,
                  groupType === 'COMPLIMENT' && { left: 0 - 20 },
                ]}
              />
            </View>
            <FastImage
              resizeMode="contain"
              source={{ uri: offerSticker }}
              style={styles.offImage}
            />
          </View>
          <View style={styles.bottomWrapper}>
            <HighlightedText
              exactMatch
              color={colors.primary.blueShadesBlue_4}
              colorVariant="b1-m"
              coloredWords={highlightedWords}
              normalColor={colors.typography.onyx}
              style={styles.text}
              text={headerText}
              variant="b1-m"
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
      </Show>
      {route.params.showSurpeise ? (
        <Animated.View
          style={[
            styles.card1Wrap,
            frontStyle,
            baseplans.length > 1 && { height: 380 },
          ]}
        >
          <LinearGradient
            colors={['#86C6F1', '#A9D2E6', '#E5FFCE']}
            style={styles.gradient}
          />
          <FastImage
            resizeMode="cover"
            source={require('@assets/images/common/gift-pattern.webp')}
            style={styles.headerBgImage}
          />
          <AnimatedLottieView
            ref={surpriseRef}
            autoPlay={false}
            cacheComposition={false}
            loop={false}
            source={require('@lottie/common/gift_flip.json')}
            speed={2}
            style={styles.giftLottie}
            onAnimationFinish={onAnimationFinish}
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
          groupType={currentGroupType}
          onPressFooterButton={onPressSuccessModalActionButton}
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
