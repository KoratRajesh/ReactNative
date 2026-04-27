import * as Haptics from 'expo-haptics';
import { ProductDetails, PurchaseDropOffPayload } from '@api/v1/products/types';
import {
  BottomSheet,
  BottomSheetRef,
  PrimaryButton,
  ScreenFrame,
  ShareIcon,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useFetchMatchTypeChats,
  useFetchSingleFlowProducts,
  usePurchaseDropOffMutation,
  useShortcutConfigInfo,
  useUserDetailsQuery,
  useVerifyPendingPurchasesMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { QueryKeyGenerator, convertBase100ToHex, debounce } from '@utils';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppState,
  AppStateStatus,
  Dimensions,
  Linking,
  Modal,
  Platform,
  Pressable,
  View,
} from 'react-native';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { useOfferUtils, usePurchaseHandler } from '../../hooks';
import { getMetricsFromLabel, getSelectedPlanIdsForFlow } from '../../utils';
import {
  Header,
  LoaderModal,
  Pagination,
  PaymentFailedModal,
  PaymentPendingModal,
  PaymentSuccessWithInfoModal,
  ReadReceiptsInfoSheet,
  TermsOfUseModal,
} from './components';
import type { Props, SelectedPlan } from './types';

import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { PauseInfoModal } from '@navigation/flows/Common';
import { useQueryClient } from '@providers';
import remoteConfig from '@react-native-firebase/remote-config';
import { useFocusEffect } from '@react-navigation/native';
import { PurchasableGroupTypes } from '@types';
import AnimatedLottieView from 'lottie-react-native';
import {
  fetchProducts,
  finishTransaction,
  getPendingTransactionsIOS,
} from 'react-native-iap';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import getUniqueSkusForFlow from '../../utils/getUniqueSkusForFlow';
import { Timer } from '../OffersScreen/OffersScreen';
import PricingItem from './components/PricingItem';
import { useSendAdEvents } from './hooks';
import styles from './styles';

const PricingScreen = ({ navigation, route }: Props) => {
  const { data: nudgeData, isLoading: gratificationDataLoading } =
    useFetchMatchTypeChats();
  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const itemsFetchRef = useRef(false);

  // Reference to the error animation
  // const errorLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the loader animation
  const loaderLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the carousel component
  const carouselRef = useRef<ICarouselInstance>(null);

  // Reference to readReceipts bottom sheet component
  const readReceiptsBottomSheetRef = useRef<BottomSheetRef>(null);

  // Reference to track if user attempted to buy anything, we could have used the state isPlanChanged, but in case of payment failures, it won't be useful
  const purchaseTrackerRef = useRef(false);

  // Flag to check if data is transformed
  const isDataTransformed = useRef(false);
  const { eligiblePlans, isShortcutMinPostsInteracted } =
    useShortcutConfigInfo();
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
  const shortcutScreenOptions = useMemo(
    () => formatProfiles(eligiblePlans),
    [eligiblePlans]
  );

  const { data: products, refetch: refetchProducts } =
    useFetchSingleFlowProducts({
      flowName: ProductFlow.PurchaseFlow,
    });
  const { offerSignatures } = useOfferUtils({
    flowName: ProductFlow.PurchaseFlow,
  });
  const isIosSubscriptionOffersEnabled = useMemo(() => {
    if (Platform.OS === 'android') return true;
    return products?.data.isIosSubscriptionOffersEnabled ?? false;
  }, [products?.data.isIosSubscriptionOffersEnabled]);

  const purchaseProducts = useMemo(() => {
    const flowDetails =
      products?.data?.flowDetails?.[ProductFlow.PurchaseFlow] ?? [];
    return flowDetails
      .filter((item) => {
        if (item.screenName === 'PURCHASE_FLOW__SHORTCUT') {
          return eligiblePlans.length > 0 && isShortcutMinPostsInteracted;
        }
        return true;
      })
      .map((item) => {
        return {
          ...item,
          productDetails:
            item.screenName === 'PURCHASE_FLOW__SHORTCUT'
              ? eligiblePlans
              : item.productDetails,
        };
      });
  }, [
    eligiblePlans,
    isShortcutMinPostsInteracted,
    products?.data?.flowDetails,
  ]);

  const offerType = useMemo(
    () =>
      products?.data?.profileLandingConfig?.premiumOfferBubbleMeta?.offerType ??
      '',
    [products?.data?.profileLandingConfig?.premiumOfferBubbleMeta]
  );

  const userType = remoteConfig().getString('ai_compliment_variant') || 'A';
  const [currentGroupType, setCurrentGroupType] =
    useState<PurchasableGroupTypes>();
  const abExperiment = useMemo(() => {
    const forAiCompliment = route.params?.forAiCompliment ?? false;
    if (forAiCompliment) {
      return {
        abPlatform: 'Firebase',
        abExpName: 'ai_compliment_variant',
        abExpVariant: userType,
        eligible_for_ai_compliment: true,
      };
    }
    const info =
      purchaseProducts.filter(
        (item) => item.productDetails[0].groupType === currentGroupType
      )[0] ?? null;
    return info?.abExperiment;
  }, [
    currentGroupType,
    purchaseProducts,
    route.params?.forAiCompliment,
    userType,
  ]);

  const [index, setIndex] = useState(0);
  const [selectedPlans, setSelectedPlans] = useState<SelectedPlan[]>([]);

  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
  const [errorModalVisivle, setErrorModalVisivle] = useState(false);
  const [hasInitiatedPurchase, setHasInitiatedPurchase] = useState(false);

  const [successWithInfoModalVisible, setSuccessWithInfoModalVisible] =
    useState(false);
  const openWithInfoSuccessModal = useCallback(
    () => setSuccessWithInfoModalVisible(true),
    []
  );
  const closeWithInfoSuccessModal = useCallback(
    () => setSuccessWithInfoModalVisible(false),
    []
  );

  const [termsOfUseVisible, setTermsOfUseVisible] = useState(false);
  const openTermsOfUseModal = useCallback(() => setTermsOfUseVisible(true), []);
  const closeTermsOfUseModal = useCallback(
    () => setTermsOfUseVisible(false),
    []
  );

  const [isCarouselSwipeable, setIsCarouselSwipeable] = useState(
    route.params.isSwipeable
  );
  const [loading, setLoading] = useState(false);
  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);

  const [bulletYOffset, setBulletYOffset] = useState(0);
  // const [errorMessage, setErrorMessage] = useState<string>();
  // const [errorCode, setErrorCode] = useState<string>();

  const { data: initData } = useFetchInitData({});

  const [showPauseModal, setShowPauseModal] = useState(false);

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({ pauseStatus: data.pauseStatus, gender: data.gender }),
  });

  const groupTypeChatCount = useMemo(() => {
    const groupType = selectedPlans[index]?.productDetails?.groupType;
    if (!groupType) return 0;
    const safeKeys = {
      COMPLIMENT: 'Compliment',
      SUPERLIKE: 'Superlike',
      POKE: 'Poke',
    } as const;
    const mappedKey = safeKeys[groupType as keyof typeof safeKeys];
    if (!mappedKey) return 0;
    const group = nudgeData?.[mappedKey];
    if (!group) return 0;
    return group.count ?? 0;
  }, [index, selectedPlans, nudgeData]);

  const logErrorEvents = useCallback(
    (eventName: string, properties?: Record<string, string>) => {
      const screen = purchaseProducts[index].templateDetails?.headerText ?? '';
      const commonProps = {
        screen,
        source: route.params.source,
        offerType,
        screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
        screen_ab_exp_name: abExperiment?.abExpName ?? '',
        screen_ab_platform: abExperiment?.abPlatform ?? '',
        price: selectedPlans[index]?.productDetails?.price ?? 0,
        groupType: selectedPlans[index]?.productDetails?.groupType,
        gratification_visible: groupTypeChatCount > 0,
        match_count: groupTypeChatCount,
      };
      AnalyticsManager.logEvent({
        eventType: EventEnum.PaymentFailedPopup,
        eventName,
        properties: { ...commonProps, ...(properties ?? {}) },
      });
    },
    [
      abExperiment?.abExpName,
      abExperiment?.abExpVariant,
      abExperiment?.abPlatform,
      groupTypeChatCount,
      index,
      offerType,
      purchaseProducts,
      route.params.source,
      selectedPlans,
    ]
  );

  const logPurchaseScreenEvents = useCallback(
    (
      eventName: string,
      properties?: Record<string, string | number | boolean>,
      includeGratification: boolean = true
    ) => {
      const screen = purchaseProducts[index]?.templateDetails?.headerText ?? '';
      const commonProps = {
        screen,
        source: route.params.source,
        offerType,
        screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
        screen_ab_exp_name: abExperiment?.abExpName ?? '',
        screen_ab_platform: abExperiment?.abPlatform ?? '',
        ...(includeGratification && {
          gratification_visible: groupTypeChatCount > 0,
          match_count: groupTypeChatCount,
        }),
      };
      AnalyticsManager.logEvent({
        eventType: EventEnum.PurchaseOptionsScreen,
        eventName,
        properties: { ...commonProps, ...(properties ?? {}) },
      });
    },
    [
      abExperiment?.abExpName,
      abExperiment?.abExpVariant,
      abExperiment?.abPlatform,
      offerType,
      index,
      purchaseProducts,
      route.params.source,
      groupTypeChatCount,
    ]
  );

  const { sendEvents } = useSendAdEvents();
  const { mutateAsync: markPurchaseDropoff } = usePurchaseDropOffMutation({});
  const [totalBackgroundTime, setTotalBackgroundTime] = useState(0);
  const appState = useRef(AppState.currentState);
  const backgroundStartTime = useRef<number | null>(null);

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
      const { productDetails: planDetails } = selectedPlans[index] || {};
      if (planDetails) {
        const otherUserId = route.params.otherUserId;
        const dropOffPayload: PurchaseDropOffPayload = {
          drop_off_type,
          flow_name: ProductFlow.PurchaseFlow,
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
          screen_name: purchaseProducts[index]?.screenName ?? '',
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
      index,
      markPurchaseDropoff,
      purchaseProducts,
      route.params.otherUserId,
      route.params.source,
      selectedPlans,
      totalBackgroundTime,
    ]
  );

  useEffect(() => {
    const navListener = navigation.addListener('beforeRemove', () => {
      if (!purchaseTrackerRef.current) {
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

  const debouncedErrorEvent = useMemo(
    () =>
      debounce(
        'error-event',
        (error: string, errorCode: string) =>
          logErrorEvents('Appeared', {
            reason: error ?? '',
            errorCode,
          }),
        1000
      ),
    [logErrorEvents]
  );

  const onError = useCallback(
    (error: string, pending: boolean, errorCode: string) => {
      if (error) {
        isPaymentInPending.current = pending;
        debouncedDropOff(errorCode);
        stopLoading();
        if (pending) {
          setPendingModalVisivle(true);
          logErrorEvents('Payment pending', {
            reason: error ?? '',
            errorCode,
          });
          return;
        }
        // setErrorMessage(error);
        // setErrorCode(errorCode);
        debouncedErrorEvent(error, errorCode);
        if (errorCode !== 'E_USER_CANCELLED') {
          setErrorModalVisivle(true);
        } else {
          purchaseTrackerRef.current = false;
          setErrorModalVisivle(false);
          // setErrorMessage(undefined);
          // setErrorCode(undefined);
        }
      }
    },
    [debouncedDropOff, debouncedErrorEvent, logErrorEvents, stopLoading]
  );

  const queryClient = useQueryClient();
  const refetchProfiles = useCallback(() => {
    queryClient.invalidateQueries({
      queryKey: QueryKeyGenerator.ShortcutPendingMatches(),
    });
  }, [queryClient]);

  const onSuccess = useCallback(() => {
    stopLoading();
    const currentGroupType = selectedPlans[index]?.productDetails?.groupType;
    if (currentGroupType === 'SHORTCUT_PROFILE') {
      refetchProfiles();
    }
    const { validityCount, validityType } = getMetricsFromLabel(
      selectedPlans[index].label
    );
    purchaseTrackerRef.current = true;
    sendEvents();
    AnalyticsManager.logEvent({
      eventType: EventEnum.PaymentSuccessPopup,
      eventName: 'Appeared',
      properties: {
        validityCount,
        validityType,
        groupType: currentGroupType,
        product_sku_id: selectedPlans[index]?.productDetails?.productSkuId,
        base_plan_identifier:
          selectedPlans[index]?.productDetails?.basePlanIdentifier,
        screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
        screen_ab_exp_name: abExperiment?.abExpName ?? '',
        screen_ab_platform: abExperiment?.abPlatform ?? '',
        source: route.params.source,
        price: selectedPlans[index]?.productDetails?.price ?? 0,
        gratification_visible: groupTypeChatCount > 0,
        match_count: groupTypeChatCount,
      },
    });
    openWithInfoSuccessModal();
  }, [
    abExperiment?.abExpName,
    abExperiment?.abExpVariant,
    abExperiment?.abPlatform,
    index,
    openWithInfoSuccessModal,
    refetchProfiles,
    route.params.source,
    selectedPlans,
    sendEvents,
    stopLoading,
    groupTypeChatCount,
  ]);

  const onPressSuccessModalActionButton = () => {
    //EVENT
    closeWithInfoSuccessModal();
    setTimeout(() => {
      navigateToPrevScreen();
    }, 200);
  };

  const offerExpiresAt = useMemo(() => {
    return purchaseProducts[index]?.offerExpiresAt;
  }, [index, purchaseProducts]);

  const offerEndTime = useMemo(() => {
    return new Date(offerExpiresAt ?? '')?.getTime() || 0;
  }, [offerExpiresAt]);

  const { initiatePurchase, initiateSubscription } = usePurchaseHandler(
    {
      baseplanId: selectedPlans[index]?.id ?? '',
      skuId: selectedPlans[index]?.productDetails?.productSkuId ?? '',
      skuType: selectedPlans[index]?.productDetails?.type ?? '',
    },
    selectedPlans.length > 0 && selectedPlans[index]?.productDetails?.isOffer
      ? 'offer'
      : 'normal',
    onSuccess,
    onError,
    route.params.source
  );

  const setHeight = useCallback((height: number) => {
    setBulletYOffset(height);
  }, []);

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      if (route.params.onSuccess) {
        route.params.onSuccess(
          selectedPlans[index]?.productDetails?.groupType,
          `You bought ${selectedPlans[index]?.label?.slice(4)}`,
          purchaseTrackerRef.current
        );
      }
      navigation.goBack();
    }
  }, [index, navigation, route.params, selectedPlans]);

  const callGratificationEvent = useCallback(
    (screen: string, screenName: string) => {
      const isEligible =
        screenName == 'PURCHASE_FLOW__COMPLIMENT' ||
        screenName == 'PURCHASE_FLOW__SUPERLIKE' ||
        screenName == 'PURCHASE_FLOW__POKE';
      if (!isEligible) return;
      const match_count =
        screenName === 'PURCHASE_FLOW__POKE'
          ? nudgeData?.Poke?.count ?? 0
          : screenName === 'PURCHASE_FLOW__COMPLIMENT'
          ? nudgeData?.Compliment?.count ?? 0
          : nudgeData?.Superlike?.count ?? 0;
      const gratification_visible = match_count > 0;
      logPurchaseScreenEvents('Gratification Event', {
        screen,
        match_count,
        gratification_visible,
        gratification_type:
          screenName === 'PURCHASE_FLOW__COMPLIMENT'
            ? 'compliment'
            : screenName === 'PURCHASE_FLOW__POKE'
            ? 'poke'
            : 'superlike',
      });
    },
    [
      logPurchaseScreenEvents,
      nudgeData?.Compliment?.count,
      nudgeData?.Poke?.count,
      nudgeData?.Superlike?.count,
    ]
  );

  const onIndexChange = (i: number) => {
    if (index !== i) {
      const screen = purchaseProducts[i].templateDetails?.headerText ?? '';
      callGratificationEvent(screen, purchaseProducts[i].screenName);
      logPurchaseScreenEvents(
        'Scroll through Options',
        {
          screen,
        },
        false
      );
    }
  };

  const gratificationEventRef = useRef(false);
  useEffect(() => {
    if (gratificationEventRef.current) return;
    if (gratificationDataLoading || !nudgeData) return;
    const groupType = route.params.groupType;
    const isEligible =
      groupType === 'POKE' ||
      groupType === 'COMPLIMENT' ||
      groupType === 'SUPERLIKE';
    if (!isEligible) return;
    gratificationEventRef.current = true;
    const match_count =
      groupType === 'POKE'
        ? nudgeData.Poke.count
        : groupType === 'COMPLIMENT'
        ? nudgeData.Compliment.count
        : nudgeData.Superlike.count;
    const gratification_visible = match_count > 0;
    logPurchaseScreenEvents('Gratification Event', {
      gratification_type: groupType.toLowerCase(),
      match_count,
      gratification_visible,
    });
  }, [
    gratificationDataLoading,
    logPurchaseScreenEvents,
    nudgeData,
    route.params.groupType,
    shortcutScreenOptions,
  ]);

  const calledOpenEven = useRef(false);
  const callOpenEvent = useCallback(
    (ind: number) => {
      const screenIndex = ind >= 0 ? ind : 0;
      if (!calledOpenEven.current && purchaseProducts.length > 0) {
        const isShortcut = route.params.groupType === 'SHORTCUT_PROFILE';
        const screen =
          purchaseProducts[screenIndex].templateDetails?.headerText ?? '';
        calledOpenEven.current = true;
        setTimeout(() => {
          logPurchaseScreenEvents(
            'Opened',
            {
              screen,
              ...(isShortcut && { option: shortcutScreenOptions }),
            },
            false
          );
        }, 300);
      }
    },
    [
      logPurchaseScreenEvents,
      purchaseProducts,
      route.params.groupType,
      shortcutScreenOptions,
    ]
  );

  // Set initial index for buying a particular item [compliment,read-receipt etc]
  const setInitialIndexRef = useRef(false);
  useEffect(() => {
    if (!setInitialIndexRef.current && purchaseProducts.length > 0) {
      const ind = purchaseProducts.findIndex((item) => {
        return item?.productDetails[0]?.groupType === route.params.groupType;
      });
      if (ind >= 0) {
        setIndex(ind);
      }
      carouselRef.current?.scrollTo({ index: ind, animated: false });
      setTimeout(() => {
        setInitialIndexRef.current = true;
      }, 150);
      callOpenEvent(ind);
    }
  }, [callOpenEvent, purchaseProducts, route.params.groupType]);

  useEffect(() => {
    setIsCarouselSwipeable(route.params.isSwipeable);
  }, [route.params.isSwipeable]);

  useEffect(() => {
    if (purchaseProducts.length > 0) {
      const { selectedPlanIds } = getSelectedPlanIdsForFlow(
        purchaseProducts.map((flow) => flow?.productDetails)
      );
      if (!isDataTransformed.current) {
        setSelectedPlans(selectedPlanIds);
        isDataTransformed.current = true;
      }
    }
  }, [purchaseProducts]);

  useEffect(() => {
    if (purchaseProducts && !itemsFetchRef.current) {
      const uniqueSkus = getUniqueSkusForFlow(purchaseProducts);
      fetchProducts({ skus: uniqueSkus.consumable });
      itemsFetchRef.current = true;
    }
  }, [purchaseProducts]);

  const onSelectPlan = useCallback(
    (plan: ProductDetails, label: string, productDetails: ProductDetails) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const { validityCount, validityType } = getMetricsFromLabel(label);
      if (selectedPlans.length > 0)
        logPurchaseScreenEvents('Option Selected', {
          validityCount,
          validityType,
          groupType: selectedPlans[index]?.productDetails?.groupType,
          product_sku_id: productDetails?.productSkuId,
          base_plan_identifier: plan.basePlanIdentifier,
          price: productDetails?.price ?? 0,
        });
      setSelectedPlans((prevData) => {
        const newData = [...prevData];
        newData[index] = {
          id: plan.basePlanIdentifier,
          label,
          productDetails,
          isDisabled: plan.isDisabled,
          price: plan.price,
          selectedOfferId: plan.offerIdentifier,
          validityType: plan.validityType,
        };
        return newData;
      });
    },
    [index, logPurchaseScreenEvents, selectedPlans]
  );

  useEffect(() => {
    if (userData?.pauseStatus) {
      setShowPauseModal(true);
    } else {
      setShowPauseModal(false);
    }
  }, [userData?.pauseStatus]);

  const onPressPurchase = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const { productDetails, id, label, selectedOfferId } =
      selectedPlans[index] || {};
    setHasInitiatedPurchase(true);
    const { validityCount, validityType } = getMetricsFromLabel(label);
    const productSkuId = productDetails?.productSkuId ?? '';
    const psSubReplacementMode = productDetails?.psSubReplacementMode;

    setCurrentGroupType(productDetails?.groupType);
    logPurchaseScreenEvents('Buy Button', {
      groupType: productDetails?.groupType,
      validityCount,
      validityType,
      product_sku_id: productSkuId,
      base_plan_identifier: id,
      price: productDetails?.price ?? 0,
    });
    // const currentPlan = selectedPlans[index];
    if (productDetails?.type === 'SUBSCRIPTION') {
      const isOffer = productDetails.isOffer;
      if (isOffer && isIosSubscriptionOffersEnabled && Platform.OS === 'ios') {
        const offerIdentifier = productDetails.offerIdentifier;
        const offerCode = productDetails.offerCode;
        const offerType = productDetails.offerType;

        if (offerType === 'CUSTOM_CODE' && offerCode) {
          isRedeemCodeOpened.current = true;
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
            id,
            selectedOfferId ?? undefined,
            iosOfferDetails,
            undefined
          );
        }
      } else {
        startLoading();
        initiateSubscription(
          productSkuId,
          id,
          selectedOfferId ?? undefined,
          undefined,
          psSubReplacementMode
        );
      }
    } else {
      startLoading();
      initiatePurchase(productSkuId, selectedOfferId ?? undefined);
    }
  }, [
    selectedPlans,
    index,
    logPurchaseScreenEvents,
    startLoading,
    isIosSubscriptionOffersEnabled,
    offerSignatures,
    initiateSubscription,
    initiatePurchase,
  ]);

  const buttonLabel = useMemo(() => {
    if (selectedPlans[index]?.isDisabled) {
      return 'Your plan is currently active';
    }
    const slicedLabel = selectedPlans[index]?.label
      ?.split(' ')
      .slice(0, -2)
      .join(' ');
    return initData?.showPriceWhilePurchase
      ? selectedPlans[index]?.label
      : slicedLabel;
  }, [index, initData?.showPriceWhilePurchase, selectedPlans]);

  const refetchDataCalled = useRef(false);
  const invalidateProducts = useCallback(() => {
    if (refetchDataCalled.current) return;
    refetchDataCalled.current = true;
    setTimeout(() => {
      refetchProducts().then(() => {
        navigation.replace('Pricing', {
          groupType: 'ALL',
          isSwipeable: true,
        });
      });
    }, 500);
  }, [navigation, refetchProducts]);

  const onSuccessRocketUpsell = useCallback(
    (type: string, label: string, didBuyAnything?: boolean) => {
      if (didBuyAnything) {
        purchaseTrackerRef.current = true;
        if (navigation.canGoBack()) {
          if (route.params.onSuccess) {
            route.params.onSuccess(type, label, didBuyAnything);
          }
          navigation.goBack();
        }
      }
    },
    [navigation, route.params]
  );

  const onNudgeAppeared = (nudge: PurchasableGroupTypes) => {
    logPurchaseScreenEvents('Upsell Nudge Appeared', {
      nudge,
    });
  };

  const onSuccessPremiumTiersUpsell = useCallback(
    (groupType: PurchasableGroupTypes) => {
      purchaseTrackerRef.current = true;
      if (navigation.canGoBack()) {
        if (route.params.onSuccess) {
          route.params.onSuccess(groupType, '', true);
        }
        navigation.goBack();
      }
    },
    [navigation, route.params]
  );

  const onPressNudgeCard = (
    nudge: PurchasableGroupTypes,
    groupType: PurchasableGroupTypes
  ) => {
    logPurchaseScreenEvents('Upsell Nudge Clicked', {
      nudge_type: nudge,
    });
    if (nudge === 'CMB__SCP_BSP') {
      navigation.navigate('Monetization', {
        screen: 'ComboOfferScreen',
        params: {
          groupType: 'CMB__SCP_BSP',
          isSwipeable: false,
          source: 'Purchase Page-Upsell Nudge',
          onSuccess: onSuccessRocketUpsell,
        },
      });
    } else if (nudge === 'SUBSCRIPTION_PLUS') {
      navigation.navigate('Monetization', {
        screen: 'PremiumTiers',
        params: {
          groupType: 'SUBSCRIPTION_PLUS',
          source:
            groupType === 'SY_UNLIMITED_LIKES'
              ? 'Upsell Nudge - Unlimited Likes'
              : 'Upsell Nudge - Advanced Filters',
          onPaymentSuccess: () => onSuccessPremiumTiersUpsell(groupType),
        },
      });
    }
  };

  const { data: purchasedItemsDetails } = useFetchAvailableItems();

  const selectedPlan = useMemo(() => {
    return selectedPlans?.[index] ?? null;
  }, [index, selectedPlans]);

  const productDetails = selectedPlan?.productDetails;
  const groupType = productDetails?.groupType;

  const paymentSuccessBalance = useMemo(() => {
    if (!groupType) return undefined;
    const itemsAvailable = purchasedItemsDetails?.itemsAvailable;
    switch (groupType) {
      case 'TWO_X_MEMES':
        return itemsAvailable?.twoXMemes ?? 0;
      case 'READ_RECEIPT':
        return itemsAvailable?.readReceipt ?? 0;
      default:
        return undefined;
    }
  }, [groupType, purchasedItemsDetails?.itemsAvailable]);

  const paymentSuccessInfoTitle = useMemo(() => {
    if (!productDetails) return '';
    const { labelCount, label } = productDetails;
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
  }, [groupType, productDetails]);

  return (
    <ScreenFrame
      colors={[colors.common.white, colors.common.white]}
      screenName="Pricing screen"
    >
      <View style={styles.wrapper}>
        <Carousel
          ref={carouselRef}
          pagingEnabled
          data={purchaseProducts}
          defaultIndex={index}
          enabled={isCarouselSwipeable}
          vertical={false}
          width={Dimensions.get('screen').width}
          panGestureHandlerProps={{
            activeOffsetX: [-10, 10],
          }}
          renderItem={({ item, index: ind }) => (
            <PricingItem
              isScreenSelected={ind === index}
              nudgeData={nudgeData}
              selectedState={selectedPlans}
              setHeight={setHeight}
              skus={item?.productDetails}
              templateDetails={item.templateDetails}
              onNudgeAppeared={onNudgeAppeared}
              onPressNudgeCard={onPressNudgeCard}
              onSelectPlan={onSelectPlan}
            />
          )}
          onSnapToItem={onIndexChange}
          onProgressChange={(_, absoluteProgress: number) => {
            if (
              setInitialIndexRef.current &&
              carouselRef.current &&
              (absoluteProgress > 0.5 ||
                carouselRef.current?.getCurrentIndex() === 0)
            ) {
              setIndex(carouselRef.current.getCurrentIndex());
            }
          }}
        />
        <View style={[styles.header, wrapperStyles]}>
          <Header
            navigateToPrevScreen={navigateToPrevScreen}
            title={purchaseProducts[index]?.templateDetails?.headerText ?? ''}
          />
        </View>
        <Show when={isCarouselSwipeable}>
          <View
            style={[styles.paginationContainer, { top: bulletYOffset - 30 }]}
          >
            <View style={styles.paginationInside}>
              {Array.from({ length: purchaseProducts.length }, (_, k) => k).map(
                (num, i) => (
                  <Pagination
                    key={num}
                    backgroundColor={colors.theme.cta}
                    currentIndex={index}
                    index={i}
                    normalWidth={5}
                    normalColor={
                      colors.typography.vampireBlack + convertBase100ToHex(20)
                    }
                  />
                )
              )}
            </View>
          </View>
        </Show>
      </View>
      {
        <View style={styles.buttonWrapper}>
          {purchaseProducts[index]?.offerExpiresAt &&
          offerEndTime > Date.now() ? (
            <Timer
              timeInMs={offerEndTime - Date.now()}
              onTimeEnd={invalidateProducts}
            />
          ) : null}
          <PrimaryButton
            isLoading={loading}
            label={buttonLabel ?? ''}
            icon={
              selectedPlans[index] ? (
                selectedPlans[index]?.productDetails?.availableOn ===
                'FREE_PREMIUM' ? (
                  <ShareIcon color={colors.common.white} strokeWidth={3} />
                ) : null
              ) : null
            }
            isDisabled={
              loading || selectedPlans[index]
                ? selectedPlans[index].isDisabled
                : false
            }
            onPress={onPressPurchase}
          />
          <View style={{ gap: 2 }}>
            <Show
              when={
                selectedPlans[index]
                  ? selectedPlans[index]?.productDetails?.type ===
                    'SUBSCRIPTION'
                  : false
              }
            >
              <StyledText style={styles.metaText} variant="c1-m">
                This is a recurring subscription that you can cancel anytime
              </StyledText>
            </Show>
            <Show
              fallback={
                <View>
                  {selectedPlans[index] && Platform.OS === 'android' ? (
                    <Pressable onPress={openTermsOfUseModal}>
                      <StyledText style={styles.termsText} variant="c1-m">
                        Terms of use
                      </StyledText>
                    </Pressable>
                  ) : null}
                </View>
              }
              when={
                selectedPlans[index]
                  ? selectedPlans[index]?.productDetails?.groupType ===
                    'READ_RECEIPT'
                  : false
              }
            >
              <View>
                {selectedPlans[index] ? (
                  <Pressable
                    onPress={() => {
                      logPurchaseScreenEvents('Read Receipts Info');
                      readReceiptsBottomSheetRef.current?.present();
                    }}
                  >
                    <StyledText style={styles.readRecieptsText} variant="b2-m">
                      How do Read Receipts work?
                    </StyledText>
                  </Pressable>
                ) : null}
              </View>
            </Show>
          </View>
        </View>
      }

      {/* pending modal */}
      <PaymentPendingModal
        isModalVisible={pendingModalVisivle}
        onClose={() => {
          logErrorEvents('Pending, okay button');
          setPendingModalVisivle(false);
          // setErrorMessage(undefined);
          // setErrorCode(undefined);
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
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showPauseModal}
      >
        <PauseInfoModal
          type="purchase"
          onDismiss={() => {
            setShowPauseModal(false);
          }}
          onPressCTAText={() => {
            setShowPauseModal(false);
          }}
        />
      </Modal>

      {selectedPlans[index] ? (
        <Modal statusBarTranslucent transparent visible={termsOfUseVisible}>
          <TermsOfUseModal
            buttonLabel={buttonLabel}
            currentPlan={selectedPlans[index]}
            onClose={closeTermsOfUseModal}
          />
        </Modal>
      ) : null}
      <BottomSheet ref={readReceiptsBottomSheetRef}>
        <ReadReceiptsInfoSheet />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default PricingScreen;
