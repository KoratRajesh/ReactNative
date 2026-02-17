import { OfferSignatureResponse } from '@api/v1/iap/types';
import {
  FlowScreenProductsResponse,
  ProductDetails,
  PurchaseDropOffPayload,
} from '@api/v1/products/types';
import { HighlightedText, PrimaryButton, Show, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import {
  useAppAssets,
  useFetchAvailableItems,
  useInterventionQueue,
  useOfferSignatureMutation,
  usePurchaseDropOffMutation,
  useUserDetailsQuery,
} from '@hooks';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { AnalyticsManager, EventEnum } from '@managers';
import { useQueryClient } from '@providers';
import { useFocusEffect } from '@react-navigation/native';
import { PurchasableGroupTypes } from '@types';
import { QueryKeyGenerator, debounce } from '@utils';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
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
import { fetchProducts } from 'react-native-iap';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { usePurchaseHandler } from '../Monetization/hooks';
import { FetchOffersProps } from '../Monetization/hooks/useOfferUtils/types';
import {
  LoaderModal,
  PaymentFailedModal,
  PaymentPendingModal,
  PaymentSuccessWithInfoModal,
} from '../Monetization/screens/Pricing/components';
import {
  getMetricsFromLabel,
  getUniqueSkusForFlow,
} from '../Monetization/utils';
import styles from './styles';
import { PriceCardInfoProps, Props } from './types';
import Svg, { Path } from 'react-native-svg';

const DropoffOffersScreen = ({ navigation, route }: Props) => {
  const {
    otherUserId,
    showSurpeise,
    screenDetails,
    flowName,
    groupType,
    source,
    offerType,
  } = route.params;
  const purchaseProducts: FlowScreenProductsResponse | null = useMemo(() => {
    const flowDetails = screenDetails?.flowDetails?.[flowName] ?? [];
    return flowDetails[0] ?? null;
  }, [flowName, screenDetails?.flowDetails]);

  const queryClient = useQueryClient();
  const openedProfile = queryClient.getQueryData<{
    name: string;
    image: string;
  }>(QueryKeyGenerator.OpenedProfileRec());

  const headerText: string = useMemo(() => {
    const rawText = purchaseProducts?.templateDetails?.headerText ?? '';
    return rawText;
  }, [purchaseProducts?.templateDetails?.headerText]);
  const renderTextWithHighlight = (text: string) => {
    const parts = text.split(/(\$[^$]+\$)/g);
    return parts.map((part) => {
      if (part.match(/\$[^$]+\$/)) {
        const highlightedText = openedProfile?.name ?? '';
        return (
          <StyledText
            key={`highlight-${part}-${highlightedText}`}
            style={{ color: colors.background.tidalGreen }}
          >
            {` ${highlightedText} `}
          </StyledText>
        );
      }
      return (
        <React.Fragment key={`text-${part.length}-${part.slice(0, 15)}`}>
          {part}
        </React.Fragment>
      );
    });
  };

  const headerBgUrl = purchaseProducts?.templateDetails?.otherMeta?.bgUrl ?? '';

  const heroLottie =
    purchaseProducts?.templateDetails?.otherMeta?.heroLottie ?? '';

  const offerSticker =
    purchaseProducts?.templateDetails?.otherMeta?.offerSticker ?? '';

  const baseplans = useMemo(() => {
    return purchaseProducts?.productDetails ?? [];
  }, [purchaseProducts?.productDetails]);

  const isIosSubscriptionOffersEnabled = useMemo(() => {
    if (Platform.OS === 'android') return true;
    return screenDetails?.isIosSubscriptionOffersEnabled ?? false;
  }, [screenDetails?.isIosSubscriptionOffersEnabled]);

  const { data: userUuid = '' } = useUserDetailsQuery({
    select: (data) => data.userUuid,
  });
  const { mutateAsync } = useOfferSignatureMutation({});
  const [offerSignatures, setOfferSignatures] =
    useState<OfferSignatureResponse['data']['signatureDetails']>();

  const subscriptionBaseplans = useMemo<ProductDetails[]>(() => {
    if (!purchaseProducts) return [];
    return purchaseProducts.productDetails.filter(
      (bp) =>
        bp.isOffer &&
        bp.offerType === 'PROMOTIONAL' &&
        bp.type === 'SUBSCRIPTION'
    );
  }, [purchaseProducts]);

  const fetchOffers = useCallback(
    async ({ baseplans }: FetchOffersProps) => {
      if (!baseplans.length) return;
      const { data } = await mutateAsync({
        offer_details: baseplans.map((item) => ({
          app_account_token: userUuid,
          offer_identifier: item.offerIdentifier,
          product_sku_id: item.productSkuId,
        })),
      });
      setOfferSignatures(data.data.signatureDetails);
    },
    [mutateAsync, userUuid]
  );

  useEffect(() => {
    if (Platform.OS === 'ios' && subscriptionBaseplans.length > 0) {
      fetchOffers({ baseplans: subscriptionBaseplans });
    }
  }, [fetchOffers, subscriptionBaseplans]);

  const abExperiment = useMemo(() => {
    return purchaseProducts?.abExperiment;
  }, [purchaseProducts?.abExperiment]);

  // Reference to the loader animation
  const loaderLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to check if the user has purchased
  const purchasedRef = useRef(false);
  const surpriseRef = useRef<AnimatedLottieView>(null);
  const introLottieRef = useRef<AnimatedLottieView>(null);

  const [selectedBasePlan, setSelectedBasePlan] = useState<ProductDetails>();
  const [loading, setLoading] = useState(false);
  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);

  const [hasInitiatedPurchase, setHasInitiatedPurchase] = useState(false);
  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
  const [errorModalVisivle, setErrorModalVisivle] = useState(false);

  const [successWithInfoModalVisible, setSuccessWithInfoModalVisible] =
    useState(false);
  const { processNextIntervention } = useInterventionQueue();
  const onPressSuccessModalActionButton = () => {
    if (selectedBasePlan?.groupType === 'TWO_X_MEMES') {
      queryClient.setQueryData(QueryKeyGenerator.SwipeableMemes(), null);
      queryClient.invalidateQueries({
        queryKey: QueryKeyGenerator.SwipeableMemes(),
      });
    }
    setSuccessWithInfoModalVisible(false);
    setTimeout(() => {
      if (navigation.canGoBack()) {
        navigation.goBack();
        processNextIntervention();
      }
    }, 200);
  };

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

  useEffect(() => {
    if (selectedBasePlan === undefined && baseplans.length > 0) {
      setSelectedBasePlan(baseplans[0]);
    }
  }, [baseplans, selectedBasePlan]);

  const buttonLabel = useMemo(() => {
    return `Get ${
      selectedBasePlan?.labelCount === 'inf' ? '' : selectedBasePlan?.labelCount
    } ${selectedBasePlan?.label} for ₹${selectedBasePlan?.price}`;
  }, [
    selectedBasePlan?.label,
    selectedBasePlan?.labelCount,
    selectedBasePlan?.price,
  ]);

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      processNextIntervention();
    }
  }, [navigation, processNextIntervention]);

  const logScreenEvents = useCallback(
    (
      eventType: EventEnum,
      eventName: string,
      properties?: Record<string, string | number>
    ) => {
      const commonProps = {
        screen: flowName,
        screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
        screen_ab_exp_name: abExperiment?.abExpName ?? '',
        screen_ab_platform: abExperiment?.abPlatform ?? '',
        price: selectedBasePlan?.price ?? 0,
        validityCount: selectedBasePlan?.validityCount ?? '',
        validityType: selectedBasePlan?.validityType,
        source, //supervibe_purchase_drop_off_offer / compliment_purchase_drop_off_offer / poke_purchase_drop_off_offer / shortcut_purchase_drop_off_offer / 2x_memes_purchase_drop_off_offer
        offer_type: offerType === 'd10' ? 'd10_offer' : 'abandon_cart',
        // product_type : Supervibe / Compliment / Poke / Shortcut / 2x Memes
        // visible_options (visible options)
        // selected_option (selected option)"
        // gratification_visible: groupTypeChatCount > 0,
        // match_count: groupTypeChatCount,
        // option (visible options)
        // no_of_options (count of options visible to the user)"
        // drop_off_type : purchase_screen / popular_profile_clicked / ai_compliment_generated / send_poke_clicked / 2x_profiles_exhaustion_card "
        // screen_ab_exp_variant //screen_ab_product_variant
        product_ab_exp_variant:
          selectedBasePlan?.abExperiment?.abExpVariant ?? '',
        product_ab_exp_name: selectedBasePlan?.abExperiment?.abExpName ?? '',
        product_ab_platform: selectedBasePlan?.abExperiment?.abPlatform ?? '',
        option: `${selectedBasePlan?.labelCount ?? ''} ${
          selectedBasePlan?.label ?? ''
        }`,
        groupType: selectedBasePlan?.groupType ?? '',
      };
      AnalyticsManager.logEvent({
        eventType,
        eventName,
        properties: { ...commonProps, ...(properties ?? {}) },
      });
    },
    [
      abExperiment?.abExpName,
      abExperiment?.abExpVariant,
      abExperiment?.abPlatform,
      offerType,
      flowName,
      selectedBasePlan?.abExperiment?.abExpName,
      selectedBasePlan?.abExperiment?.abExpVariant,
      selectedBasePlan?.abExperiment?.abPlatform,
      selectedBasePlan?.groupType,
      selectedBasePlan?.label,
      selectedBasePlan?.labelCount,
      selectedBasePlan?.price,
      selectedBasePlan?.validityCount,
      selectedBasePlan?.validityType,
      source,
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
      otherUserId,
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
        logScreenEvents(EventEnum.PaymentFailedPopup, 'Payment pending', {
          reason: error ?? '',
          errorCode,
        });
        purchasedRef.current = true;
        return;
      }

      logScreenEvents(EventEnum.PaymentFailedPopup, 'Appeared', {
        reason: error ?? '',
        errorCode,
      });

      if (errorCode !== 'E_USER_CANCELLED') {
        setErrorModalVisivle(true);
        purchasedRef.current = true;
      } else {
        setErrorModalVisivle(false);
      }
    },
    [debouncedDropOff, logScreenEvents, stopLoading]
  );

  // const { refetch: refetchProfiles } = usePaginatedShortcutMatchQuery();
  const refetchShortcuts = useCallback(() => {
    queryClient.invalidateQueries({
      queryKey: QueryKeyGenerator.ShortcutPendingMatches(),
    });
  }, [queryClient]);
  const onSuccess = useCallback(() => {
    purchasedRef.current = true;
    stopLoading();
    setSuccessWithInfoModalVisible(true);
    if (selectedBasePlan?.groupType === 'SHORTCUT_PROFILE') {
      setTimeout(() => {
        refetchShortcuts();
      }, 100);
    }
    logScreenEvents(EventEnum.PaymentSuccessPopup, 'Appeared');
  }, [
    logScreenEvents,
    refetchShortcuts,
    selectedBasePlan?.groupType,
    stopLoading,
  ]);

  useEffect(() => {
    if (purchaseProducts) {
      const uniqueSkus = getUniqueSkusForFlow([purchaseProducts]);
      fetchProducts({ skus: uniqueSkus.consumable });
    }
  }, [purchaseProducts]);

  const { initiatePurchase, initiateSubscription } = usePurchaseHandler(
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

  const onPressPurchase = useCallback(() => {
    try {
      const { validityCount, validityType } = getMetricsFromLabel(buttonLabel);
      const productSkuId = selectedBasePlan?.productSkuId ?? '';
      const psSubReplacementMode = selectedBasePlan?.psSubReplacementMode;
      setHasInitiatedPurchase(true);
      setCurrentGroupType(selectedBasePlan?.groupType);
      const basePlanIdentifier = selectedBasePlan?.basePlanIdentifier ?? '';
      const offerIdentifier = selectedBasePlan?.offerIdentifier;
      logScreenEvents(EventEnum.DropOffOfferScreen, 'Buy Button', {
        groupType: selectedBasePlan?.groupType ?? '',
        validityCount,
        validityType,
        product_sku_id: productSkuId,
        base_pkan_identifier: basePlanIdentifier,
      });
      if (selectedBasePlan?.type === 'SUBSCRIPTION') {
        const isOffer = selectedBasePlan?.isOffer;
        if (
          isOffer &&
          isIosSubscriptionOffersEnabled &&
          Platform.OS === 'ios'
        ) {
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
              iosOfferDetails,
              undefined
            );
          }
        } else {
          startLoading();
          initiateSubscription(
            productSkuId,
            basePlanIdentifier,
            offerIdentifier,
            undefined,
            psSubReplacementMode
          );
        }
      } else {
        startLoading();
        initiatePurchase(productSkuId, offerIdentifier);
      }
    } catch (e) {
      console.log('>>e', e);
    }
  }, [
    buttonLabel,
    selectedBasePlan?.psSubReplacementMode,
    selectedBasePlan?.productSkuId,
    selectedBasePlan?.basePlanIdentifier,
    selectedBasePlan?.offerIdentifier,
    selectedBasePlan?.groupType,
    selectedBasePlan?.type,
    selectedBasePlan?.isOffer,
    selectedBasePlan?.offerCode,
    selectedBasePlan?.offerType,
    logScreenEvents,
    isIosSubscriptionOffersEnabled,
    offerSignatures,
    startLoading,
    initiateSubscription,
    initiatePurchase,
  ]);

  const highlightedWords = [];
  const surpriseAnimationFinishRef = useRef(false);
  const onTapOutside = () => {
    if (!surpriseAnimationFinishRef.current) return;
    navigateToPrevScreen();
  };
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
      setTimeout(() => {
        introLottieRef.current?.play();
      }, 500);
    }
  }, [flip, showSurpeise]);

  const animationFinishedRef = useRef(false);
  const onAnimationFinish = () => {
    if (Platform.OS === 'ios') {
      // iOS: Use guard to prevent double-flip
      if (animationFinishedRef.current) return;
      animationFinishedRef.current = true;
      setTimeout(() => {
        flip.value = withTiming(1, { duration });
        setTimeout(() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          introLottieRef.current?.play();
          surpriseAnimationFinishRef.current = true;
        }, 600);
      }, 750);
    } else {
      // Android: Original implementation
      setTimeout(() => {
        flip.value = withTiming(flip.value === 0 ? 1 : 0, { duration });
        setTimeout(() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          introLottieRef.current?.play();
          surpriseAnimationFinishRef.current = true;
        }, 600);
      }, 750);
    }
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

  const [currentGroupType, setCurrentGroupType] =
    useState<PurchasableGroupTypes>();

  const onPressCard = (plan: ProductDetails) => {
    if (loading) return;
    logScreenEvents(EventEnum.DropOffOfferScreen, 'Option Selected', {
      product_sku_id: plan.productSkuId,
      base_pkan_identifier: plan.basePlanIdentifier,
      price: plan?.price ?? 0,
      product_ab_exp_variant: plan?.abExperiment?.abExpVariant ?? '',
      product_ab_exp_name: plan?.abExperiment?.abExpName ?? '',
      product_ab_platform: plan?.abExperiment?.abPlatform ?? '',
      option: `${plan?.labelCount ?? ''} ${plan?.label ?? ''}`,
      groupType: plan?.groupType ?? '',
    });
    setSelectedBasePlan(plan);
  };

  const { data: purchasedItemsDetails } = useFetchAvailableItems();
  const paymentSuccessBalance = useMemo(() => {
    if (!selectedBasePlan) return undefined;
    const { groupType } = selectedBasePlan;
    const itemsAvailable = purchasedItemsDetails?.itemsAvailable;
    switch (groupType) {
      case 'TWO_X_MEMES':
        return itemsAvailable?.twoXMemes ?? 0;
      case 'READ_RECEIPT':
        return itemsAvailable?.readReceipt ?? 0;
      default:
        return undefined;
    }
  }, [purchasedItemsDetails?.itemsAvailable, selectedBasePlan]);

  const paymentSuccessInfoTitle = useMemo(() => {
    if (!selectedBasePlan) return '';
    const { labelCount, label, groupType } = selectedBasePlan;
    switch (groupType) {
      case 'TWO_X_MEMES':
        return `You bought 2x Memes for ${labelCount} ${label}`;
      case 'READ_RECEIPT':
        return `You bought ${labelCount} Read receipts`;
      case 'SHORTCUT_PROFILE':
        return `You bought ${labelCount} Shortcut profiles`;
      case 'BOOST_PROFILE':
        return `You bought ${labelCount} Profile Boost`;
      case 'UNDO_SNOOZE':
        return `You bought ${labelCount} Undo Snoozes`;
      case 'SY_ADVANCED_FILTER':
        return `You bought Advanced filter for ${labelCount} ${label}`;
      case 'SY_UNLIMITED_LIKES':
        return `You bought Unlimited likes for ${labelCount} ${label}`;
      default:
        return `You bought ${labelCount} ${label}`;
    }
  }, [selectedBasePlan]);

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
    blueShimmerRef.current?.pause();
    if (shimmerCount < 2) {
      setShimmerCount(shimmerCount + 1);
    }
  };

  const blueShimmerRef = useRef<AnimatedLottieView>(null);

  const flipAnimBgUrl =
    purchaseProducts?.templateDetails?.otherMeta?.flipAnimAssets?.bgUrl ?? '';
  const giftLottie =
    purchaseProducts?.templateDetails?.otherMeta?.flipAnimAssets?.giftLottie ??
    '';

  useEffect(() => {
    if (baseplans.length === 1) {
      setTimeout(() => {
        blueShimmerRef.current?.play();
      }, 500);
    }
  }, [baseplans.length]);

  const singlePlanPrice = useMemo(() => {
    return baseplans.length > 0 ? baseplans[0].price : 0;
  }, [baseplans]);

  const singlePlanView = (
    <Animated.View
      style={[
        styles.singlePlanWrapper,
        backStyle,
        Platform.OS === 'ios' && { zIndex: 10, elevation: 10 },
      ]}
    >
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
            uri: openedProfile?.image,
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
            {`₹${singlePlanPrice}`}
          </StyledText>
        </View>
      </View>
      <StyledText style={styles.infoText} variant="b-ultra">
        {renderTextWithHighlight(headerText)}
      </StyledText>
      <View style={styles.singlePlanBottom}>
        <PrimaryButton
          label={buttonLabel}
          variant="white"
          onPress={onPressPurchase}
        />
        <AnimatedLottieView
          ref={blueShimmerRef}
          resizeMode="cover"
          source={{ uri: lotties?.blueShimmer ?? '' }}
          speed={0.3}
          style={styles.shimmarlottie}
          onAnimationFinish={onFinishButtonShimmer}
        />
      </View>
      <View style={styles.specialOfferTag}>
        <StyledText style={styles.specialOfferText} variant="c1-m">
          ONE-TIME OFFER
        </StyledText>
      </View>
    </Animated.View>
  );

  const { data: userInfo } = useUserDetailsQuery();
  const pronouns =
    userInfo?.gender === 'Non-Binary'
      ? 'THEM'
      : userInfo?.gender === 'Male'
      ? 'HER'
      : 'HIM';
  const notchTitle =
    groupType === 'TWO_X_MEMES'
      ? '2X PROFILES'
      : groupType === 'SUPERLIKE'
      ? 'SUPERVIBE'
      : groupType === 'SHORTCUT_PROFILE'
      ? 'SHORTCUT'
      : groupType === 'COMPLIMENT'
      ? 'COMPLIMENTS'
      : `POKE ${pronouns}`;

  return (
    <View style={styles.wrapper}>
      <Pressable
        style={[styles.bgOverelay, Platform.OS === 'ios' && { zIndex: 0 }]}
        onPress={onTapOutside}
      />
      <View
        style={
          Platform.OS === 'ios'
            ? { zIndex: 10, position: 'relative' }
            : undefined
        }
      >
        <Show fallback={singlePlanView} when={baseplans.length > 1}>
          <Animated.View
            style={[
              styles.innerWrapper,
              backStyle,
              Platform.OS === 'ios' && { elevation: 10 },
            ]}
          >
            <View style={styles.headerViewWrap}>
              <View style={styles.headerView}>
                <LinearGradient
                  colors={['#EBFFAF', '#98C2DF', '#C8E5F9']}
                  style={styles.gradientBorder}
                />
                <View style={styles.headerInsideView}>
                  <LinearGradient
                    colors={['#5595C0', '#9AC4E0', '#C9E6FA']}
                    style={styles.gradientBorder}
                  />
                  <FastImage
                    resizeMode="cover"
                    source={{ uri: headerBgUrl }}
                    style={styles.headerBgImageWrap}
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
              </View>
              <View style={styles.topNotchWrap}>
                <View style={styles.topNotch}>
                  <StyledText style={styles.topNotchText} variant="b2-b">
                    {notchTitle}
                  </StyledText>
                </View>
                <View style={{ position: 'absolute', bottom: 0 }}>
                  <View style={styles.leftArcGreen}>
                    <TriangleCurve color={colors.background.tidalGreen} />
                  </View>
                  <View style={styles.leftArcBlue}>
                    <TriangleCurve color={'#5595C0'} />
                  </View>
                </View>
                <View style={{ position: 'absolute', bottom: 0, right: 0 }}>
                  <View style={styles.rightArcGreen}>
                    <TriangleCurve color={colors.background.tidalGreen} />
                  </View>
                  <View style={styles.rightArcBlue}>
                    <TriangleCurve color={'#5595C0'} />
                  </View>
                </View>
              </View>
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
        {showSurpeise ? (
          <Animated.View
            style={[
              styles.card1Wrap,
              frontStyle,
              baseplans.length === 1 && { height: 380 },
              Platform.OS === 'ios' && { elevation: 10 },
            ]}
          >
            <LinearGradient
              style={styles.gradient}
              colors={
                baseplans.length > 1
                  ? ['#86C6F1', '#A9D2E6', '#E5FFCE']
                  : ['#030B11', '#071C2C']
              }
            />
            <FastImage
              resizeMode="cover"
              source={{ uri: flipAnimBgUrl }}
              style={styles.headerBgImage}
            />
            <AnimatedLottieView
              ref={surpriseRef}
              // key={
              //   Platform.OS === 'ios' ? Date.now() + Math.random() : undefined
              // }
              autoPlay={false}
              cacheComposition={false}
              loop={false}
              source={{ uri: giftLottie }}
              speed={2}
              style={styles.giftLottie}
              onAnimationFinish={onAnimationFinish}
            />
          </Animated.View>
        ) : null}
      </View>
      {/* pending modal */}
      <PaymentPendingModal
        isModalVisible={pendingModalVisivle}
        onClose={() => {
          logScreenEvents(EventEnum.PaymentFailedPopup, 'Pending, okay button');
          setPendingModalVisivle(false);
        }}
      />
      {/* success modal */}
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={successWithInfoModalVisible ? hasInitiatedPurchase : false}
      >
        <PaymentSuccessWithInfoModal
          balance={paymentSuccessBalance}
          groupType={currentGroupType ?? ''}
          title={paymentSuccessInfoTitle}
          onPressFooterButton={onPressSuccessModalActionButton}
        />
      </Modal>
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

const TriangleCurve = ({ color }: { color: string }) => {
  return (
    <Svg height="100%" viewBox="0 0 200 200" width="100%">
      <Path
        fill={color}
        d="
          M0 185
          C110 185, 180 180, 188 18  
          C190 10, 190 6, 190 2
          L190 198                  
          C180 198, 110 198, 0 185  
          Z
        "
      />
    </Svg>
  );
};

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

export default DropoffOffersScreen;
