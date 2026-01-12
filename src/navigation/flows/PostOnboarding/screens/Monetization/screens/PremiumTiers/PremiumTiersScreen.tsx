import * as Haptics from 'expo-haptics';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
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
import {
  CrossIcon,
  InfoIcon,
  PrimaryButton,
  ScreenFrame,
  Show,
  StyledText,
  TickIcon,
} from '@components';
import {
  ProductDetails,
  PurchaseDropOffPayload,
  TierHeaderList,
} from '@api/v1/products/types';
import {
  PaymentFailedModal,
  PaymentPendingModal,
  PaymentSuccessWithInfoModal,
  TermsOfUseModal,
} from '../Pricing/components';
import {
  FeatureRowProps,
  IncludeCellProps,
  Props,
  SelectedPlan,
} from './types';
import { PREMIUM_INCLUDES_ICON_MAP, colors, dimensions } from '@foundation';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  useFetchInitData,
  useFetchSingleFlowProducts,
  // useInterventionQueue,
  usePurchaseDropOffMutation,
} from '@hooks';
import { useOfferUtils, usePurchaseHandler } from '../../hooks';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ProductFlow,
  ProductTemplateId,
} from '@hooks/products/useFetchAllFlowsProducts';
import { debounce } from '@utils';
import { getProducts } from 'react-native-iap';
import {
  generatePlanLabelInfoForFlow,
  getSelectedPlanIdsForPremiumTiers,
  getUniqueSkusForFlow,
} from '../../utils';
import styles from './styles';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IncludedInfoTooltip, PriceInfoCard } from './components';
import FastImage from '@d11/react-native-fast-image';
import {
  Gesture,
  GestureDetector,
  ScrollView,
} from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  runOnJS,
  SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { PurchasableGroupTypes } from '@types';

const TICK_COLOR = '#484E36';
const PremiumTiersScreen = ({ navigation, route }: Props) => {
  const carouselRef = useRef<ICarouselInstance>(null);
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const [index, setIndex] = useState(0);
  const [selectedPlans, setSelectedPlans] = useState<ProductDetails[]>([]);
  const [errorModalVisivle, setErrorModalVisivle] = useState(false);
  const [hasInitiatedPurchase, setHasInitiatedPurchase] = useState(false);

  const itemsFetchRef = useRef(false);

  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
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
  const [loading, setLoading] = useState(false);
  const purchaseTrackerRef = useRef(false);

  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);

  const [termsOfUseVisible, setTermsOfUseVisible] = useState(false);
  const openTermsOfUse = useCallback(() => setTermsOfUseVisible(true), []);
  const closeTermsOfUse = useCallback(() => setTermsOfUseVisible(false), []);

  const { data: initData } = useFetchInitData({});

  const flowName = ProductFlow.SubscriptionTiersFlow;
  const { data: products } = useFetchSingleFlowProducts({
    flowName: flowName,
  });
  const { offerSignatures } = useOfferUtils({
    flowName: flowName,
  });

  const isIosSubscriptionOffersEnabled = useMemo(() => {
    if (Platform.OS === 'android') return true;
    return products?.data.isIosSubscriptionOffersEnabled ?? false;
  }, [products?.data.isIosSubscriptionOffersEnabled]);

  const purchaseProducts = useMemo(() => {
    return products?.data?.flowDetails?.[flowName] ?? [];
  }, [flowName, products?.data?.flowDetails]);

  const flowData = useMemo(() => {
    return purchaseProducts?.[0];
  }, [purchaseProducts]);

  const templateDetails = useMemo(() => {
    return flowData?.templateDetails;
  }, [flowData]);

  const isGridVarient = useMemo(() => {
    return (
      templateDetails.templateId ===
      ProductTemplateId.SUBSCRIPTION_TIERS_GRID_TEMPLATE
    );
  }, [templateDetails.templateId]);

  const headerList = useMemo(() => {
    return templateDetails?.headerList ?? [];
  }, [templateDetails?.headerList]);

  // const headerTitle = useMemo(() => {
  //   return headerList[index]?.headerText ?? '';
  // }, [headerList, index]);

  // const abExperiment = useMemo(() => {
  //   return purchaseProducts?.abExperiment;
  // }, [purchaseProducts?.abExperiment]);

  // const offerEndTime = useMemo(() => {
  //   return new Date(purchaseProducts?.offerExpiresAt ?? '')?.getTime() || 0;
  // }, [purchaseProducts?.offerExpiresAt]);

  // const { processNextIntervention } = useInterventionQueue();
  // useEffect(() => {
  //   //TODO: check in live iOS App for check outside payment done
  //   const unsubscribe = purchaseUpdatedListener((purchase) => {
  //     console.log('purchase', purchase);
  //   });
  //   const errorUnsubscribe = purchaseErrorListener((error) => {
  //     console.log('error', error);
  //   });
  //   return () => {
  //     unsubscribe.remove();
  //     errorUnsubscribe.remove();
  //   };
  // }, []);

  const onSuccess = useCallback(() => {
    stopLoading();

    purchaseTrackerRef.current = true;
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
    //     option: selectedBasePlan?.validityType,
    //     validityCount: selectedBasePlan?.validityCount ?? '',
    //     validityType: selectedBasePlan?.validityType,
    //     groupType: selectedBasePlan?.groupType,
    //     price: selectedBasePlan?.price ?? 0,
    //   },
    // });
    openWithInfoSuccessModal();
  }, [openWithInfoSuccessModal, stopLoading]);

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

  const logErrorEvents = useCallback(
    (eventName: string, properties?: Record<string, string>) => {
      console.log('eventName', eventName, properties);
      // const screen = purchaseProducts[index].templateDetails?.headerText ?? '';
      // const commonProps = {
      //   screen,
      //   source: route.params.source,
      //   offerType,
      //   screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
      //   screen_ab_exp_name: abExperiment?.abExpName ?? '',
      //   screen_ab_platform: abExperiment?.abPlatform ?? '',
      //   price: selectedPlans[index]?.productDetails?.price ?? 0,
      //   groupType: selectedPlans[index]?.productDetails?.groupType,
      //   gratification_visible: groupTypeChatCount > 0,
      //   match_count: groupTypeChatCount,
      // };
      // AnalyticsManager.logEvent({
      //   eventType: EventEnum.PaymentFailedPopup,
      //   eventName,
      //   properties: { ...commonProps, ...(properties ?? {}) },
      // });
    },
    [
      // abExperiment?.abExpName,
      // abExperiment?.abExpVariant,
      // abExperiment?.abPlatform,
      // groupTypeChatCount,
      // index,
      // offerType,
      // purchaseProducts,
      // route.params.source,
      // selectedPlans,
    ]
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
          screen_name: flowData?.screenName ?? '',
          source_name: route.params.source ?? '',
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
      flowData?.screenName,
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

  const calledOpenEven = useRef(false);
  const callOpenEvent = useCallback(
    (ind: number) => {
      console.log('ind', ind);
      if (!calledOpenEven.current && purchaseProducts.length > 0) {
        // const screen =
        //   purchaseProducts[screenIndex].templateDetails?.headerText ?? '';
        calledOpenEven.current = true;
        setTimeout(() => {
          // logPurchaseScreenEvents(
          //   'Opened',
          //   {
          //     screen,
          //     ...(isShortcut && { option: shortcutScreenOptions }),
          //   },
          //   false
          // );
        }, 300);
      }
    },
    [purchaseProducts.length]
  );

  // Set initial index for buying a particular item [compliment,undo,... etc]
  const setInitialIndexRef = useRef(false);
  useEffect(() => {
    if (
      !setInitialIndexRef.current &&
      purchaseProducts.length > 0 &&
      headerList.length > 0
    ) {
      const ind = headerList.findIndex((item) => {
        return item?.groupType === route.params.groupType;
      });
      if (ind >= 0) {
        setIndex(ind);
      }
      carouselRef.current?.scrollTo({
        index: ind >= 0 ? ind : 0,
        animated: false,
      });
      setTimeout(() => {
        setInitialIndexRef.current = true;
      }, 150);
      callOpenEvent(ind);
    }
  }, [callOpenEvent, headerList, purchaseProducts, route.params.groupType]);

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
          logErrorEvents('Payment pending', {
            reason: error ?? '',
            errorCode,
          });
          return;
        }
        logErrorEvents('Appeared', {
          reason: error ?? '',
          errorCode,
        });
        if (errorCode !== 'E_USER_CANCELLED') {
          setErrorModalVisivle(true);
        } else {
          purchaseTrackerRef.current = false;
          setErrorModalVisivle(false);
        }
      }
    },
    [debouncedDropOff, logErrorEvents, stopLoading]
  );

  const selectedBasePlan = selectedPlans?.[index];
  const { initiateSubscription, initiatePurchase } = usePurchaseHandler(
    {
      baseplanId: selectedBasePlan?.basePlanIdentifier ?? '',
      skuId: selectedBasePlan?.productSkuId ?? '',
      skuType: selectedBasePlan?.type ?? '',
    },
    selectedBasePlan?.isOffer ? 'offer' : 'normal',
    onSuccess,
    onError,
    route.params.source
  );

  useEffect(() => {
    if (purchaseProducts && !itemsFetchRef.current) {
      const uniqueSkus = getUniqueSkusForFlow(purchaseProducts);
      getProducts({ skus: uniqueSkus.consumable });
      itemsFetchRef.current = true;
    }
  }, [purchaseProducts]);

  const onPressSuccessModalActionButton = () => {
    closeWithInfoSuccessModal();
    setTimeout(() => {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }, 200);
  };

  const callBuyButtonEvent = useCallback(() => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.PremiumOfferScreen,
    //   eventName: 'Buy Button',
    //   properties: {
    //     screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
    //     screen_ab_exp_name: abExperiment?.abExpName ?? '',
    //     screen_ab_platform: abExperiment?.abPlatform ?? '',
    //     product_ab_exp_variant:
    //       selectedBasePlan?.abExperiment?.abExpVariant ?? '',
    //     option: selectedBasePlan?.validityType ?? '',
    //     product_ab_exp_name: selectedBasePlan?.abExperiment?.abExpName ?? '',
    //     product_ab_platform: selectedBasePlan?.abExperiment?.abPlatform ?? '',
    //     source: flowName,
    //     price: selectedBasePlan?.price ?? 0,
    //   },
    // });
  }, []);

  const onPressBuyButton = async () => {
    callBuyButtonEvent();

    const productSkuId = selectedBasePlan?.productSkuId ?? '';
    setHasInitiatedPurchase(true);
    if (selectedBasePlan?.type === 'SUBSCRIPTION') {
      const basePlanIdentifier = selectedBasePlan?.basePlanIdentifier ?? '';
      const offerIdentifier = selectedBasePlan?.offerIdentifier;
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
  };

  const onPressClose = () => {
    navigation.goBack();
  };

  const validateCount = (count: string) => {
    return count === 'inf' ? '\u221E' : count;
  };

  const firstTimeRef = useRef(true);
  useEffect(() => {
    if (firstTimeRef.current) {
      // AnalyticsManager.logEvent({
      //   eventType: EventEnum.PremiumOfferScreen,
      //   eventName: 'Screen Opened',
      //   properties: {
      //     screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
      //     screen_ab_exp_name: abExperiment?.abExpName ?? '',
      //     screen_ab_platform: abExperiment?.abPlatform ?? '',
      //     source: flowName,
      //   },
      // });
      firstTimeRef.current = false;
    }
  }, []);

  // Flag to check if data is transformed
  const isDataTransformed = useRef(false);

  useEffect(() => {
    if (purchaseProducts.length > 0 && headerList.length > 0) {
      const { selectedPlanIds } = getSelectedPlanIdsForPremiumTiers(
        purchaseProducts.map((flow) => flow?.productDetails),
        headerList
      );
      if (!isDataTransformed.current) {
        setSelectedPlans(selectedPlanIds);
        isDataTransformed.current = true;
      }
    }
  }, [purchaseProducts, headerList]);

  // const onIndexChange = useCallback(
  //   (i: number) => {
  //     if (index !== i) {
  // const screen = purchaseProducts[i].templateDetails?.headerText ?? '';
  // callGratificationEvent(screen, purchaseProducts[i].screenName);
  // logPurchaseScreenEvents(
  //   'Scroll through Options',
  //   {
  //     screen,
  //   },
  //   false
  // );
  //     }
  //   },
  //   [index]
  // );

  const handleSwipe = useCallback(
    (direction: 'next' | 'prev') => {
      if (direction === 'next' && index < headerList.length - 1) {
        carouselRef.current?.scrollTo({ index: index + 1, animated: true });
      } else if (direction === 'prev' && index > 0) {
        carouselRef.current?.scrollTo({ index: index - 1, animated: true });
      }
    },
    [index, headerList.length]
  );

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-20, 20])
        .failOffsetY([-20, 20])
        .onEnd((e) => {
          if (e.translationX < -50) {
            runOnJS(handleSwipe)('next');
          } else if (e.translationX > 50) {
            runOnJS(handleSwipe)('prev');
          }
        }),
    [handleSwipe]
  );

  const onProgressAChange = useCallback(
    (_: number, absoluteProgress: number) => {
      const roundedIndex = Math.round(absoluteProgress);
      if (roundedIndex !== index) {
        const diff = Math.abs(absoluteProgress - roundedIndex);
        if (diff < 0.4) {
          setIndex(roundedIndex);
        }
      }
    },
    [index]
  );

  const lastHapticIndexRef = useRef(index);
  const onProgressBChange = useCallback(
    (_: number, absoluteProgress: number) => {
      if (
        setInitialIndexRef.current &&
        carouselRef.current &&
        (absoluteProgress > 0.5 || carouselRef.current?.getCurrentIndex() === 0)
      ) {
        const newIndex = carouselRef.current.getCurrentIndex();
        setIndex(newIndex);
        if (lastHapticIndexRef.current !== newIndex) {
          lastHapticIndexRef.current = newIndex;
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
      }
    },
    []
  );

  const offeringsData = useMemo(() => {
    const apiItems = templateDetails?.items ?? [];
    if (apiItems.length === 0) return [];
    const headerRow = {
      itemName: 'HEADER_TITLE_ROW',
      itemInfo: 'What you get:',
    };
    return [headerRow, ...apiItems];
  }, [templateDetails?.items]);

  const enabledBenefitsMap = useMemo(() => {
    const map = new Map<string, Set<string>>();
    const currentValidity = selectedBasePlan?.validityType;
    if (!currentValidity || !flowData?.productDetails) return map;

    flowData.productDetails.forEach((p) => {
      if (p.validityType === currentValidity) {
        if (!map.has(p.groupType)) {
          map.set(p.groupType, new Set());
        }
        p.items?.forEach((item) => map.get(p.groupType)?.add(item.name));
      }
    });
    return map;
  }, [flowData, selectedBasePlan?.validityType]);

  const getShowTick = useCallback(
    (itemName: string, tierIndex: number) => {
      const targetGroupType = headerList[tierIndex]?.groupType;
      return enabledBenefitsMap.get(targetGroupType)?.has(itemName) ?? false;
    },
    [headerList, enabledBenefitsMap]
  );

  const renderIncludedCell = useCallback(
    ({
      isHeader,
      tierIndex,
      itemName,
      title,
      isLastCell,
    }: IncludeCellProps) => {
      const isSelected = tierIndex === index;
      const showTick = !isHeader && getShowTick(itemName, tierIndex);
      const selectedStyles = isSelected
        ? [
            styles.selectedColumn,
            isHeader && styles.selectedHeaderBorder,
            isLastCell && styles.selectedLastCell,
          ]
        : [];

      return (
        <Pressable
          style={[styles.includedTick, selectedStyles]}
          onPress={() => {
            carouselRef.current?.scrollTo({ index: tierIndex, animated: true });
          }}
        >
          {isHeader ? (
            <StyledText
              variant="c1-m"
              style={{
                color: isSelected
                  ? colors.primary.yaleBlue
                  : colors.typography.blueDisabled_2,
              }}
            >
              {title}
            </StyledText>
          ) : showTick ? (
            <TickIcon
              color={isSelected ? colors.background.tidalGreen : TICK_COLOR}
            />
          ) : null}
        </Pressable>
      );
    },
    [index, getShowTick]
  );

  const [tooltipInfo, setTooltipInfo] = useState<{
    title: string;
    description: string;
    position: { x: number; y: number };
  } | null>(null);
  const iconRefs = useRef<{ [key: string]: View | null }>({});

  const onPressInfoIcon = useCallback(
    (itemName: string) => {
      const ref = iconRefs.current[itemName];
      const templateItem = templateDetails?.items?.find(
        (t) => t.itemName === itemName
      );
      if (ref && templateItem?.tooltipInfo) {
        ref.measure((x, y, width, height, pageX, pageY) => {
          setTooltipInfo({
            title: templateItem.tooltipInfo.title,
            description: templateItem.tooltipInfo.description,
            position: { x: pageX + width / 2, y: pageY },
          });
        });
      }
    },
    [templateDetails?.items]
  );

  const visibleOfferings = useMemo(() => {
    return offeringsData.filter((item) => {
      if (item.itemName === 'HEADER_TITLE_ROW') return true;
      return headerList.some((_, index) => getShowTick(item.itemName, index));
    });
  }, [offeringsData, getShowTick, headerList]);

  const onSelectPlan = useCallback(
    (plan: ProductDetails, tierIndex: number) => {
      setSelectedPlans((prevData) => {
        const newData = [...prevData];
        newData[tierIndex] = plan;
        return newData;
      });
    },
    []
  );

  const renderedTierwiseProducts = useCallback(
    (plans: ProductDetails[], tierIndex: number) =>
      plans.map((plan) => {
        const priceToRender =
          (plan?.pricePerUnit ?? 0) > 0 ? plan.pricePerUnit : plan.price;
        return (
          <Pressable
            key={plan.basePlanIdentifier}
            style={styles.planCardWrap}
            onPress={() => onSelectPlan(plan, tierIndex)}
          >
            <PriceInfoCard
              discountPercentage={plan.discountPercentage}
              duration={plan.label}
              isUpgradable={plan.isUpgradable}
              offerPrice={priceToRender}
              originalPrice={plan.priceBeforeDiscount}
              suffixToRender={plan.pricePerUnitSuffix}
              title={validateCount(plan.labelCount)}
              upgradeText={plan.upgradeText}
              isSelected={
                selectedPlans[tierIndex]?.basePlanIdentifier ===
                plan.basePlanIdentifier
              }
            />
          </Pressable>
        );
      }),
    [onSelectPlan, selectedPlans]
  );

  const buttonLabel = useMemo(() => {
    const item = selectedPlans?.[index];
    if (!item) return '';
    if (item?.isDisabled) return 'Your plan is currently active';
    const label = `Get ${
      item.validityType !== 'LIFETIME' ? `${item.labelCount} ` : ''
    }${item.label} ${item.groupType === 'SUBSCRIPTION' ? 'plan ' : ''}for ₹${
      item.price
    }`;
    const slicedLabel = label.split(' ').slice(0, -2).join(' ');
    return initData?.showPriceWhilePurchase ? label : slicedLabel;
  }, [index, initData?.showPriceWhilePurchase, selectedPlans]);

  const isButtonDisabled = useMemo(() => {
    if (loading) return true;
    return selectedPlans[index]?.isDisabled ?? false;
  }, [loading, index, selectedPlans]);

  const showTermsOfUse = useMemo(() => {
    return selectedPlans[index] && Platform.OS === 'android';
  }, [index, selectedPlans]);

  const renderedOffering = useMemo(() => {
    return visibleOfferings.map((item, idx) => {
      const isHeader = item.itemName === 'HEADER_TITLE_ROW';
      const matchingItem = selectedBasePlan?.items?.find(
        (planItem) => planItem.name === item.itemName
      );
      const displayInfo = matchingItem?.itemInfo ?? item.itemInfo;
      return (
        <View key={item.itemName}>
          <View style={styles.offeringInfoWrap}>
            <View style={styles.offeringInfoView}>
              <StyledText style={styles.offeringTitle} variant="c1-m">
                {displayInfo}
              </StyledText>
              {!isHeader && (
                <Pressable
                  ref={(el) => {
                    if (el) {
                      iconRefs.current[item.itemName] = el as unknown as View;
                    }
                  }}
                  style={styles.infoIconWrap}
                  onPress={() => onPressInfoIcon(item.itemName)}
                >
                  <InfoIcon
                    color={colors.typography.onyx}
                    size={12}
                    strokeWidth={0.82}
                  />
                </Pressable>
              )}
            </View>
            {headerList.map((headerItem, i) => (
              <React.Fragment key={headerItem.titleText}>
                {renderIncludedCell({
                  isHeader,
                  tierIndex: i,
                  itemName: item.itemName,
                  title: headerItem.titleText,
                  isLastCell: idx === visibleOfferings.length - 1,
                })}
              </React.Fragment>
            ))}
          </View>
          {idx < visibleOfferings.length - 1 && !isHeader && (
            <View style={styles.separatorLine} />
          )}
        </View>
      );
    });
  }, [
    headerList,
    selectedBasePlan?.items,
    visibleOfferings,
    renderIncludedCell,
    onPressInfoIcon,
  ]);

  const renderHeaderTile = useCallback(
    ({ item }: { item: { headerImageUrl: string; headerBgUrl: string } }) => {
      // const discount = '20% off';
      return (
        <View style={styles.carouselItem}>
          <FastImage
            resizeMode="cover"
            source={{ uri: item.headerBgUrl }}
            style={styles.bgGradient}
          />
          <FastImage
            resizeMode="contain"
            source={{ uri: item.headerImageUrl }}
            style={styles.headerIcon}
          />
          {/* <Show when={discount.length > 0}>
            <View style={styles.discountTagWrap}>
              <StyledText style={styles.discountTag}>{discount}</StyledText>
            </View>
          </Show> */}
        </View>
      );
    },
    []
  );

  const renderedProducts = useMemo(
    () =>
      renderedTierwiseProducts(
        flowData?.productDetails?.filter(
          (plan) => plan.groupType === headerList[index]?.groupType
        ) ?? [],
        index
      ),
    [flowData, headerList, index, renderedTierwiseProducts]
  );

  const renderScreens = useCallback(
    ({
      item,
      index: tierIndex,
      animationValue,
    }: {
      item: TierHeaderList;
      index: number;
      animationValue: SharedValue<number>;
    }) => {
      const plans =
        flowData?.productDetails?.filter(
          (plan) => plan.groupType === item.groupType
        ) ?? [];
      return (
        <CarouselTierItem
          animationValue={animationValue}
          getShowTick={getShowTick}
          headerList={headerList}
          item={item}
          plans={plans}
          renderHeaderTile={renderHeaderTile}
          renderedTierwiseProducts={renderedTierwiseProducts}
          tierIndex={tierIndex}
          visibleOfferings={visibleOfferings}
        />
      );
    },
    [
      flowData?.productDetails,
      renderHeaderTile,
      renderedTierwiseProducts,
      getShowTick,
      headerList,
      visibleOfferings,
    ]
  );

  const currentPlanForTermsOfUse = useMemo(() => {
    const item = selectedPlans[index];
    if (item) {
      const plan: SelectedPlan = {
        id: item.basePlanIdentifier,
        label: generatePlanLabelInfoForFlow(
          item,
          item.type === 'CONSUMABLE',
          item.groupType
        ).label,
        productDetails: item,
        isDisabled: item.isDisabled,
        price: item.price,
        selectedOfferId: item.offerIdentifier,
        validityType: item.validityType,
      };
      return plan;
    }
    return null;
  }, [index, selectedPlans]);

  const isPlanForUpgrade = useMemo(() => {
    return selectedPlans[index]?.isUpgradable ?? false;
  }, [index, selectedPlans]);

  const planEndInfo = useMemo(() => {
    return 'Buying this ends your current plan and starts this one instantly.';
  }, []);

  return (
    <ScreenFrame screenName="PremiumTiersScreen">
      <View style={styles.wrapper}>
        <LinearGradient
          colors={['#062E37', '#000000']}
          style={styles.bgGradient}
        />
        <View style={[styles.headerInside, wrapperStyle]}>
          <View style={styles.headerTitle}>
            {/* <StyledText style={styles.screenTitle} variant="h3">
              {headerTitle}
            </StyledText> */}
            <Pressable style={styles.crossIcon} onPress={onPressClose}>
              <CrossIcon color={colors.common.white} size={16} />
            </Pressable>
          </View>
        </View>
        {isGridVarient ? (
          <View style={styles.bodyWrap}>
            <View style={styles.carouselWrap}>
              {headerList.length > 0 ? (
                <Carousel
                  ref={carouselRef}
                  pagingEnabled
                  data={headerList}
                  defaultIndex={index}
                  height={64}
                  loop={false}
                  mode="parallax"
                  renderItem={renderHeaderTile}
                  style={styles.carousel}
                  vertical={false}
                  width={Dimensions.get('screen').width}
                  modeConfig={{
                    parallaxScrollingScale: 1,
                    parallaxScrollingOffset: 32,
                  }}
                  onProgressChange={onProgressAChange}
                />
              ) : null}
              <Show when={headerList?.length > 1}>
                <View style={styles.paginationWrap}>
                  {headerList?.map((item, i) => (
                    <View
                      key={item.headerText}
                      style={index === i ? styles.dotActive : styles.dot}
                    />
                  ))}
                </View>
              </Show>
            </View>
            <ScrollView contentContainerStyle={styles.scrollView}>
              <View style={styles.plansWrap}>{renderedProducts}</View>
              <View style={styles.includedListWrap}>
                <IncludedTitleWithSeparator includedTitle={'what’s included'} />
                <GestureDetector gesture={panGesture}>
                  <View style={styles.offerings}>{renderedOffering}</View>
                </GestureDetector>
              </View>
            </ScrollView>
          </View>
        ) : (
          <View style={styles.bodyWrap}>
            {headerList.length > 0 ? (
              <Carousel
                ref={carouselRef}
                enabled
                pagingEnabled
                data={headerList}
                defaultIndex={index}
                mode="parallax"
                renderItem={renderScreens}
                style={styles.carousel}
                vertical={false}
                width={Dimensions.get('screen').width}
                modeConfig={{
                  parallaxScrollingScale: 1,
                  parallaxScrollingOffset: 32,
                }}
                onProgressChange={onProgressBChange}
              />
            ) : null}
            <Show when={headerList?.length > 1}>
              <View style={styles.paginationBWrap}>
                {headerList?.map((item, i) => (
                  <View
                    key={item.headerText}
                    style={index === i ? styles.dotActive : styles.dot}
                  />
                ))}
              </View>
            </Show>
          </View>
        )}
        <View style={styles.buttonWrap}>
          <Show when={isPlanForUpgrade}>
            <StyledText style={styles.endPlanInfo} variant="c1-m">
              {planEndInfo}
            </StyledText>
          </Show>
          <PrimaryButton
            isDisabled={isButtonDisabled}
            isLoading={loading}
            label={buttonLabel}
            variant="blueDark"
            onPress={onPressBuyButton}
          />
          <Show
            when={isButtonDisabled}
            fallback={
              <Show when={showTermsOfUse}>
                <Pressable style={styles.termsWrap} onPress={openTermsOfUse}>
                  <StyledText style={styles.termsText} variant="c1-m">
                    Terms of use
                  </StyledText>
                </Pressable>
              </Show>
            }
          >
            <StyledText style={styles.cancelText} variant="c1-m">
              This is a recurring subscription that you can cancel anytime
            </StyledText>
          </Show>
        </View>
      </View>
      <IncludedInfoTooltip
        description={tooltipInfo?.description ?? ''}
        isVisible={!!tooltipInfo}
        position={tooltipInfo?.position ?? { x: 0, y: 0 }}
        title={tooltipInfo?.title ?? ''}
        onClose={() => setTooltipInfo(null)}
      />
      {currentPlanForTermsOfUse ? (
        <Modal statusBarTranslucent transparent visible={termsOfUseVisible}>
          <TermsOfUseModal
            buttonLabel={buttonLabel}
            currentPlan={currentPlanForTermsOfUse}
            onClose={closeTermsOfUse}
          />
        </Modal>
      ) : null}
      {/* pending modal */}
      <PaymentPendingModal
        isModalVisible={pendingModalVisivle}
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
          groupType={selectedBasePlan?.groupType ?? ''}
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
          groupType={selectedBasePlan?.groupType ?? ''}
          onPressFooterButton={onPressSuccessModalActionButton}
        />
      </Modal>
    </ScreenFrame>
  );
};

const TIER_ORDER = {
  SUBSCRIPTION: 0,
  SUBSCRIPTION_PLUS: 1,
  SUBSCRIPTION_VIP: 2,
} as const;

const TIER_LABEL = {
  SUBSCRIPTION: 'Premium',
  SUBSCRIPTION_PLUS: 'Premium PRO',
  SUBSCRIPTION_VIP: 'Premium MAX',
} as const;

const TIER_UPGRADE_TEXT = {
  SUBSCRIPTION: undefined,
  SUBSCRIPTION_PLUS: 'Everything from Premium',
  SUBSCRIPTION_VIP: 'Everything from Premium PRO',
} as const;

const CarouselTierItem = ({
  item,
  tierIndex,
  animationValue,
  plans,
  renderHeaderTile,
  renderedTierwiseProducts,
  getShowTick,
  headerList,
  visibleOfferings,
}: {
  animationValue: SharedValue<number>;
  getShowTick: (itemName: string, tierIndex: number) => boolean;
  headerList: TierHeaderList[];
  item: TierHeaderList;
  plans: ProductDetails[];
  renderHeaderTile: (props: { item: TierHeaderList }) => React.ReactElement;
  renderedTierwiseProducts: (
    plans: ProductDetails[],
    tierIndex: number
  ) => React.ReactNode;
  tierIndex: number;
  visibleOfferings: { itemInfo: string; itemName: string }[];
}) => {
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      animationValue.value,
      [-0.6, 0, 0.6],
      [0, 1, 0],
      'clamp'
    ),
    transform: [
      {
        scale: interpolate(
          animationValue.value,
          [-1, 0, 1],
          [0.94, 1, 0.94],
          'clamp'
        ),
      },
    ],
  }));

  const tierType = item.groupType;
  const tierRank = TIER_ORDER[tierType];

  const tierIndexMap = useMemo(() => {
    return headerList.reduce<Record<string, number>>((acc, h, idx) => {
      acc[h.groupType] = idx;
      return acc;
    }, {});
  }, [headerList]);

  const featuresToDisplay = useMemo(() => {
    return visibleOfferings.filter(({ itemName }) => {
      if (itemName === 'HEADER_TITLE_ROW') return false;
      if (!getShowTick(itemName, tierIndex)) return false;
      return Object.entries(TIER_ORDER).every(([type, rank]) => {
        if (rank >= tierRank) return true;
        const idx = tierIndexMap[type];
        return idx === undefined || !getShowTick(itemName, idx);
      });
    });
  }, [visibleOfferings, tierIndex, tierRank, tierIndexMap, getShowTick]);

  const includedTitle = `${TIER_LABEL[tierType]} included`;
  const upgradeText: string | undefined = TIER_UPGRADE_TEXT[tierType];
  const unlockMoreInPro: PurchasableGroupTypes[] = [
    'BOOST_PROFILE',
    'REMATCH',
    'UNDO_SNOOZE',
  ];
  const unlockMoreInMax: PurchasableGroupTypes[] = [
    'TWO_X_MEMES',
    'POKE',
    'READ_RECEIPT',
    'AI_PROFILE_ASSISTANT',
    'TRAVEL_PASS',
  ];
  const unlockMoreList =
    tierType === 'SUBSCRIPTION'
      ? unlockMoreInPro
      : tierType === 'SUBSCRIPTION_PLUS'
      ? unlockMoreInMax
      : [];
  const bgColor = '#0E1A1D';
  return (
    <View style={{ flex: 1, gap: 32 }}>
      <View style={{ height: 64 }}>{renderHeaderTile({ item })}</View>
      <Animated.View style={[{ flex: 1 }, animatedStyle]}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollView,
            { marginLeft: -dimensions[5], marginRight: dimensions[5] },
          ]}
        >
          <View style={styles.plansWrap}>
            {renderedTierwiseProducts(plans, tierIndex)}
          </View>

          <View style={styles.includedListWrap}>
            <IncludedTitleWithSeparator includedTitle={includedTitle} />
            <View style={{ gap: 16, marginTop: 24 }}>
              {upgradeText ? (
                <FeatureRow
                  icon={PREMIUM_INCLUDES_ICON_MAP[tierType]}
                  text={upgradeText}
                />
              ) : null}
              {featuresToDisplay.map(({ itemName, itemInfo }) => (
                <FeatureRow
                  key={itemName}
                  icon={PREMIUM_INCLUDES_ICON_MAP[itemName]}
                  text={itemInfo}
                />
              ))}
            </View>
            {unlockMoreList.length > 0 ? (
              <View
                style={{ marginTop: 32, borderRadius: 16, overflow: 'hidden' }}
              >
                <LinearGradient
                  colors={['#042730', '#0D596F']}
                  style={styles.bgGradient}
                />
                <View
                  style={{
                    margin: 1,
                    gap: 16,
                    padding: 12,
                    backgroundColor: bgColor,
                    borderRadius: 16,
                  }}
                >
                  <StyledText
                    style={{
                      color: colors.background.arcticBlue,
                      textAlign: 'center',
                    }}
                  >
                    🔓 Unlock 6 more features for best value
                  </StyledText>
                  <View
                    style={{
                      flexDirection: 'row',
                      gap: 8,
                      justifyContent: 'center',
                    }}
                  >
                    {unlockMoreList.map((item) => (
                      <FastImage
                        key={item}
                        resizeMode="contain"
                        source={PREMIUM_INCLUDES_ICON_MAP[item]}
                        style={styles.featureRowIcon}
                      />
                    ))}
                  </View>
                </View>
              </View>
            ) : null}
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
};

const FeatureRow = ({ icon, text, onPressInfo }: FeatureRowProps) => (
  <View style={styles.featureRow}>
    <FastImage
      resizeMode="contain"
      source={icon}
      style={styles.featureRowIcon}
    />
    <View style={styles.featureRowText}>
      <StyledText style={{ color: colors.typography.tDisabled }} variant="b2-m">
        {text}
      </StyledText>
      <Pressable style={styles.infoIconWrap} onPress={onPressInfo}>
        <InfoIcon color={colors.typography.onyx} size={12} strokeWidth={0.82} />
      </Pressable>
    </View>
  </View>
);

const IncludedTitleWithSeparator = ({
  includedTitle,
}: {
  includedTitle: string;
}) => {
  return (
    <View style={styles.planTitleWrap}>
      <FastImage
        resizeMode="contain"
        source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
        style={styles.heartDivider}
      />
      <StyledText style={styles.whatsIncluded} variant="b2-m">
        {includedTitle}
      </StyledText>
      <FastImage
        resizeMode="contain"
        source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
        style={styles.heartDivider}
      />
    </View>
  );
};
export default PremiumTiersScreen;
