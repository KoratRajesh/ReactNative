import * as Haptics from 'expo-haptics';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import {
  Dimensions,
  Linking,
  Modal,
  Platform,
  Pressable,
  View,
} from 'react-native';
import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  InfoIcon,
  PrimaryButton,
  ScreenFrame,
  Show,
  StyledText,
  TickIcon,
} from '@components';
import { ProductDetails, TierHeaderList } from '@api/v1/products/types';
import { IncludeCellProps, Props } from './types';
import { ICON_MAP, PREMIUM_ICON_MAP, colors, dimensions } from '@foundation';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useFetchSingleFlowProducts,
} from '@hooks';
import {
  useDropOffTracking,
  useOfferUtils,
  usePurchaseHandler,
} from '../../hooks';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ProductFlow,
  ProductTemplateId,
} from '@hooks/products/useFetchAllFlowsProducts';
import { debounce } from '@utils';
import { fetchProducts } from 'react-native-iap';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  IncludedInfoSheet,
  IncludedTitleWithSeparator,
  PriceInfoCard,
  CarouselTierItem,
} from './components';
import { PaymentStatusModals } from '../../components/PaymentStatusModals';
import FastImage, { FastImageProps } from '@d11/react-native-fast-image';
import {
  Gesture,
  GestureDetector,
  ScrollView,
} from 'react-native-gesture-handler';
import { runOnJS, SharedValue } from 'react-native-reanimated';
import { PurchasableGroupTypes } from '@types';
import { usePurchaseState } from '../Pricing/hooks/usePurchaseState';
import {
  generatePlanLabelInfoForFlow,
  getSelectedPlanIdsForPremiumTiers,
  getUniqueSkusForFlow,
} from '../../utils';
import { SelectedPlan } from '../../types';
import { LoaderModal } from '../Pricing/components';
import AnimatedLottieView from 'lottie-react-native';
import { AnalyticsManager, EventEnum } from '@managers';
import { useSendAdEvents } from '../Pricing/hooks';

const TICK_COLOR = '#484E36';
const TIER_BG_COLORS = {
  SUBSCRIPTION: '#FAFFEB',
  SUBSCRIPTION_PLUS: '#243377',
  SUBSCRIPTION_VIP: '#52397E',
};

const PremiumTiersScreen = ({ navigation, route }: Props) => {
  const carouselRef = useRef<ICarouselInstance>(null);
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const [index, setIndex] = useState(0);
  const [selectedPlans, setSelectedPlans] = useState<ProductDetails[]>([]);
  const [hasInitiatedPurchase, setHasInitiatedPurchase] = useState(false);
  const itemsFetchRef = useRef(false);
  const setInitialIndexRef = useRef(false);
  const [termsOfUseVisible, setTermsOfUseVisible] = useState(false);
  const openTermsOfUse = useCallback(() => setTermsOfUseVisible(true), []);

  const loaderLottieRef = useRef<AnimatedLottieView>(null);

  const { data: initData } = useFetchInitData({});

  const flowName = ProductFlow.SubscriptionTiersFlow;
  const { data: products } = useFetchSingleFlowProducts({
    flowName: flowName,
  });
  const { offerSignatures } = useOfferUtils({
    flowName: flowName,
  });
  const { data: availableItems } = useFetchAvailableItems();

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
      templateDetails?.templateId ===
      ProductTemplateId.SUBSCRIPTION_TIERS_GRID_TEMPLATE
    );
  }, [templateDetails?.templateId]);

  const headerList = useMemo(() => {
    return templateDetails?.headerList ?? [];
  }, [templateDetails?.headerList]);

  const abExperiment = useMemo(() => {
    const info =
      purchaseProducts.filter(
        (item) =>
          item.productDetails[0].groupType === headerList[index]?.groupType
      )[0] ?? null;
    return info?.abExperiment;
  }, [headerList, index, purchaseProducts]);

  const { sendEvents } = useSendAdEvents();
  const {
    loading,
    startLoading,
    stopLoading,
    pendingModalVisible,
    setPendingModalVisible,
    successModalVisible,
    setSuccessModalVisible,
    errorModalVisible,
    setErrorModalVisible,
    onSuccess,
  } = usePurchaseState({
    onSuccessCallback: () => {
      purchaseTrackerRef.current = true;
      sendEvents();
      logEvent(EventEnum.PaymentSuccessPopup, 'Appeared');
    },
    onPendingCallback: () => {
      logPurchaseErrorEvents('Pending, okay button');
    },
  });

  const { callPurchaseDropOffAPI, purchaseTrackerRef, isRedeemCodeOpened } =
    useDropOffTracking({
      flowName,
      index,
      screenName: flowData?.screenName ?? '',
      selectedPlans,
      source: route.params.source ?? '',
    });

  const offerType = useMemo(
    () =>
      products?.data?.profileLandingConfig?.premiumOfferBubbleMeta?.offerType ??
      '',
    [products?.data?.profileLandingConfig?.premiumOfferBubbleMeta]
  );

  const commonMixPanelProperties = useMemo(() => {
    const screen = headerList?.[index]?.headerText ?? '';
    const item = selectedPlans?.[index];
    const activePlan = availableItems?.premiumDetails;
    return {
      screen,
      offerType,
      source: route.params.source,
      screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
      screen_ab_exp_name: abExperiment?.abExpName ?? '',
      screen_ab_platform: abExperiment?.abPlatform ?? '',
      view_type: isGridVarient ? 'grid' : 'concise',
      available_for_purchase: item?.isDisabled ? 'no' : 'yes',
      upgrade_tag_visible: item?.upgradeText ? 'yes' : 'no',
      price: item?.price ?? 0,
      groupType: item?.groupType,
      validityType: item?.validityType,
      validityCount: item?.validityCount,
      base_plan_identifier: item?.basePlanIdentifier,
      product_sku_id: item?.productSkuId,
      // is_discounted_offer: item?.isDiscountedOffer ? 'yes' : 'no',
      ...(availableItems?.hasPremium && {
        existing_plan_groupType: activePlan?.groupType ?? '',
        existing_plan_base_plan_identifier:
          activePlan?.basePlanIdentifier ?? '',
        existing_plan_product_sku_id: activePlan?.skuId ?? '',
        existing_plan_validityType: activePlan?.validityType ?? '',
        existing_plan_validityCount: activePlan?.validityCount ?? '',
        existing_plan_autorenewal_status:
          activePlan?.validityType === 'LIFETIME'
            ? 'NA'
            : activePlan?.autoRenewEnabled
            ? 'active'
            : 'cancelled',
      }),
    };
  }, [
    abExperiment?.abExpName,
    abExperiment?.abExpVariant,
    abExperiment?.abPlatform,
    availableItems?.hasPremium,
    availableItems?.premiumDetails,
    headerList,
    index,
    isGridVarient,
    offerType,
    route.params.source,
    selectedPlans,
  ]);

  const logEvent = useCallback(
    (
      eventType: EventEnum,
      eventName: string,
      properties?: Record<string, unknown>
    ) => {
      AnalyticsManager.logEvent({
        eventType: eventType,
        eventName: eventName,
        properties: {
          ...commonMixPanelProperties,
          ...(properties ?? {}),
        },
      });
    },
    [commonMixPanelProperties]
  );

  const isFirstOpenedLoggedRef = useRef(false);
  const logPurchaseScreenEvents = useCallback(
    (
      eventName: string,
      properties?: {
        plan?: ProductDetails;
        tierIndex?: number;
        [key: string]: unknown;
      }
    ) => {
      const { plan, tierIndex, ...rest } = properties ?? {};
      let planProps = {};
      if (plan) {
        planProps = {
          available_for_purchase: plan.isDisabled ? 'no' : 'yes',
          upgrade_tag_visible: plan.upgradeText ? 'yes' : 'no',
          price: plan.price ?? 0,
          groupType: plan.groupType,
          validityType: plan.validityType,
          validityCount: plan.validityCount,
          base_plan_identifier: plan.basePlanIdentifier,
          product_sku_id: plan.productSkuId,
          ...(tierIndex !== undefined && {
            screen: headerList?.[tierIndex]?.headerText ?? '',
          }),
        };
      }
      logEvent(EventEnum.PurchaseOptionsScreen, eventName, {
        ...planProps,
        ...rest,
      });
    },
    [logEvent, headerList]
  );
  const logPurchaseErrorEvents = useCallback(
    (eventName: string, properties?: Record<string, unknown>) =>
      logEvent(EventEnum.PaymentFailedPopup, eventName, properties),
    [logEvent]
  );

  useEffect(() => {
    const navListener = navigation.addListener('beforeRemove', () => {
      if (!purchaseTrackerRef.current) {
        callPurchaseDropOffAPI({ fromClose: true });
      }
    });

    return navListener;
  }, [callPurchaseDropOffAPI, navigation, purchaseTrackerRef]);

  useEffect(() => {
    if (
      !isFirstOpenedLoggedRef.current &&
      purchaseProducts.length > 0 &&
      selectedPlans.length > 0
    ) {
      isFirstOpenedLoggedRef.current = true;
      const targetIndex = headerList.findIndex((item) => {
        return item?.groupType === route.params.groupType;
      });
      const ind = targetIndex >= 0 ? targetIndex : 0;
      setIndex(ind);
      lastHapticIndexRef.current = ind;
      carouselRef.current?.scrollTo({
        index: ind,
        animated: false,
      });
      setTimeout(() => {
        setInitialIndexRef.current = true;
      }, 500);
      logPurchaseScreenEvents('Opened', {
        plan: selectedPlans?.[ind],
        tierIndex: ind,
      });
    }
  }, [
    headerList,
    selectedPlans,
    logPurchaseScreenEvents,
    purchaseProducts.length,
    route.params.groupType,
  ]);

  const currentPlanForTermsOfUse = useMemo(() => {
    const item = selectedPlans[index];
    if (item) {
      const plan: SelectedPlan = {
        id: item.basePlanIdentifier,
        label: generatePlanLabelInfoForFlow(
          item,
          item.type === 'CONSUMABLE',
          item.groupType as PurchasableGroupTypes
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

  const selectedBasePlan = selectedPlans?.[index];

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
        debouncedDropOff(errorCode);
        stopLoading();
        if (pending) {
          setPendingModalVisible(true);
          logPurchaseErrorEvents('Payment pending', {
            reason: error ?? '',
            errorCode,
          });
          return;
        }
        logPurchaseErrorEvents('Appeared', {
          reason: error ?? '',
          errorCode,
        });
        if (errorCode !== 'E_USER_CANCELLED') {
          setErrorModalVisible(true);
        } else {
          purchaseTrackerRef.current = false;
          setErrorModalVisible(false);
        }
      }
    },
    [
      debouncedDropOff,
      logPurchaseErrorEvents,
      stopLoading,
      setPendingModalVisible,
      setErrorModalVisible,
      purchaseTrackerRef,
    ]
  );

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
      fetchProducts({ skus: uniqueSkus.consumable });
      itemsFetchRef.current = true;
    }
  }, [purchaseProducts]);

  const onPressSuccessModalActionButton = () => {
    setSuccessModalVisible(false);
    setTimeout(() => {
      if (navigation.canGoBack()) {
        if (route.params.onPaymentSuccess) {
          route.params.onPaymentSuccess();
        }
        navigation.goBack();
      }
    }, 200);
  };

  const onPressBuyButton = async () => {
    logPurchaseScreenEvents('Buy Button');

    const productSkuId = selectedBasePlan?.productSkuId ?? '';
    const psSubReplacementMode = selectedBasePlan?.psSubReplacementMode;
    setHasInitiatedPurchase(true);
    if (selectedBasePlan?.type === 'SUBSCRIPTION') {
      const basePlanIdentifier = selectedBasePlan?.basePlanIdentifier ?? '';
      const offerIdentifier = selectedBasePlan?.offerIdentifier;
      const isOffer = selectedBasePlan?.isOffer;
      if (isOffer && isIosSubscriptionOffersEnabled && Platform.OS === 'ios') {
        const offerCode = selectedBasePlan?.offerCode;
        const offerType = selectedBasePlan?.offerType;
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
      initiatePurchase(productSkuId, selectedBasePlan?.offerIdentifier);
    }
  };

  const onPressClose = () => {
    navigation.goBack();
  };

  const validateCount = (count: string) => {
    return count === 'inf' ? '\u221E' : count;
  };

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
      if (!setInitialIndexRef.current) return;
      const roundedIndex = Math.round(absoluteProgress);
      const diff = Math.abs(absoluteProgress - roundedIndex);
      if (diff < 0.4) {
        setIndex((prev) => {
          if (prev !== roundedIndex) return roundedIndex;
          return prev;
        });
        if (lastHapticIndexRef.current !== roundedIndex) {
          lastHapticIndexRef.current = roundedIndex;
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          logPurchaseScreenEvents('Scroll through Options', {
            plan: selectedPlans?.[roundedIndex],
            tierIndex: roundedIndex,
          });
        }
      }
    },
    [logPurchaseScreenEvents, selectedPlans]
  );

  const onIndexChange = useCallback(
    (i: number) => {
      if (index !== i) {
        logPurchaseScreenEvents('Scroll through Options', {
          plan: selectedPlans?.[i],
          tierIndex: i,
        });
      }
    },
    [index, logPurchaseScreenEvents, selectedPlans]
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
        setIndex((prev) => {
          if (prev !== newIndex) return newIndex;
          return prev;
        });
        if (lastHapticIndexRef.current !== newIndex) {
          lastHapticIndexRef.current = newIndex;
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onIndexChange(newIndex);
        }
      }
    },
    [onIndexChange]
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

  const hasPremiumBeforeRef = useRef<boolean | undefined>(undefined);
  if (hasPremiumBeforeRef.current === undefined && availableItems) {
    hasPremiumBeforeRef.current = availableItems?.hasPremium;
  }

  const premiumInfoText = useMemo(() => {
    return hasPremiumBeforeRef.current &&
      selectedBasePlan?.type === 'SUBSCRIPTION'
      ? `From next renewal the price will be ${
          selectedBasePlan?.priceWithoutProration ?? selectedBasePlan?.price
        }`
      : undefined;
  }, [
    selectedBasePlan?.price,
    selectedBasePlan?.priceWithoutProration,
    selectedBasePlan?.type,
  ]);

  const planValidity =
    selectedBasePlan?.validityType === 'LIFETIME'
      ? 'lifetime'
      : selectedBasePlan?.validityType === 'WEEKLY'
      ? '7 days'
      : '30 days';
  const currentPlanTierType =
    selectedBasePlan?.groupType === 'SUBSCRIPTION_VIP'
      ? 'MAX'
      : selectedBasePlan?.groupType === 'SUBSCRIPTION_PLUS'
      ? 'PRO'
      : 'LITE';
  const premiumPurchaseTitle = useMemo(() => {
    return `You bought PREMIUM ${currentPlanTierType} for ${planValidity}`;
  }, [currentPlanTierType, planValidity]);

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
                textAlign: 'center',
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

  const includedInfoSheetRef = useRef<BottomSheetRef>(null);
  const [tooltipInfo, setTooltipInfo] = useState<{
    title: string;
    description?: string;
    list?: string[];
    source?: FastImageProps['source'];
  }>({ title: '' });

  const openIncludedInfoSheet = useCallback(
    (
      groupType: 'SUBSCRIPTION' | 'SUBSCRIPTION_PLUS',
      title: string,
      shouldOverrideItemInfo = false
    ) => {
      const source = PREMIUM_ICON_MAP[groupType];
      const enabledNames = enabledBenefitsMap.get(groupType);
      const targetPlan = shouldOverrideItemInfo
        ? flowData?.productDetails?.find(
            (p) =>
              p.groupType === groupType &&
              p.validityType === selectedBasePlan?.validityType
          )
        : undefined;
      const list =
        templateDetails?.items
          ?.filter((item) => enabledNames?.has(item.itemName))
          ?.map((item) => {
            if (!shouldOverrideItemInfo) {
              return item.itemInfo;
            }
            const matchingItem = targetPlan?.items?.find(
              (planItem) => planItem.name === item.itemName
            );
            return matchingItem?.itemInfo ?? item.itemInfo;
          }) ?? [];
      setTooltipInfo({
        title,
        list,
        source,
      });
      includedInfoSheetRef.current?.present();
    },
    [
      enabledBenefitsMap,
      flowData?.productDetails,
      selectedBasePlan?.validityType,
      templateDetails?.items,
    ]
  );

  const onPressInfoIcon = useCallback(
    (itemName: string) => {
      logPurchaseScreenEvents('Info Button', {
        info_option: itemName,
      });
      if (itemName === 'FROM_PREMIUM_INCLUDES') {
        openIncludedInfoSheet(
          'SUBSCRIPTION',
          'Everything from Premium lite includes'
        );
      } else if (itemName === 'FROM_PREMIUM_PLUS_INCLUDES') {
        openIncludedInfoSheet(
          'SUBSCRIPTION_PLUS',
          'Everything from Premium pro includes',
          true
        );
      } else {
        const templateItem = templateDetails?.items?.find(
          (item) => item.itemName === itemName
        );
        if (templateItem?.tooltipInfo) {
          setTooltipInfo({
            title: templateItem.tooltipInfo.title,
            description: templateItem.tooltipInfo.description,
            source: ICON_MAP[templateItem.itemName],
          });
          includedInfoSheetRef.current?.present();
        }
      }
    },
    [logPurchaseScreenEvents, openIncludedInfoSheet, templateDetails?.items]
  );

  const visibleOfferings = useMemo(() => {
    return offeringsData.filter((item) => {
      if (item.itemName === 'HEADER_TITLE_ROW') return true;
      return headerList.some((_, index) => getShowTick(item.itemName, index));
    });
  }, [offeringsData, getShowTick, headerList]);

  const onSelectPlan = useCallback(
    (plan: ProductDetails, tierIndex: number) => {
      logPurchaseScreenEvents('Option Selected', { plan });
      setSelectedPlans((prevData) => {
        const newData = [...prevData];
        newData[tierIndex] = plan;
        return newData;
      });
    },
    [logPurchaseScreenEvents]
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
    if (item?.disabledText) return item?.disabledText;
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
                  title: headerItem.columnTitle,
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

  const premiumOfferBubbleMeta = useMemo(
    () => products?.data?.profileLandingConfig?.premiumOfferBubbleMeta,
    [products?.data?.profileLandingConfig?.premiumOfferBubbleMeta]
  );

  const offerdiscountPercentage = useMemo(
    () => premiumOfferBubbleMeta?.discountPercentage,
    [premiumOfferBubbleMeta?.discountPercentage]
  );

  const renderHeaderTile = useCallback(
    ({
      item,
    }: {
      item: { headerImageUrl: string; headerBgUrl: string; groupType: string };
    }) => {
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
          {offerdiscountPercentage ? (
            <View
              style={[
                styles.discountTagWrap,
                {
                  backgroundColor: TIER_BG_COLORS[item.groupType],
                },
              ]}
            >
              <StyledText
                style={[
                  styles.discountTag,
                  {
                    color:
                      item.groupType === 'SUBSCRIPTION'
                        ? colors.common.black
                        : colors.common.white,
                  },
                ]}
              >{`${offerdiscountPercentage} % off`}</StyledText>
            </View>
          ) : null}
        </View>
      );
    },
    [offerdiscountPercentage]
  );

  const onPressUnlockMoreFeatures = useCallback(
    (newIndex: number, nudge_type: string) => {
      logPurchaseScreenEvents('Upsell Nudge Clicked', {
        nudge_type,
      });
      carouselRef.current?.scrollTo({
        index: newIndex,
        animated: true,
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    },
    [logPurchaseScreenEvents]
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
          selectedPlan={selectedPlans[tierIndex]}
          tierIndex={tierIndex}
          visibleOfferings={visibleOfferings}
          onPressInfoIcon={onPressInfoIcon}
          onPressUnlockMoreFeatures={onPressUnlockMoreFeatures}
        />
      );
    },
    [
      flowData?.productDetails,
      getShowTick,
      headerList,
      renderHeaderTile,
      renderedTierwiseProducts,
      selectedPlans,
      visibleOfferings,
      onPressInfoIcon,
      onPressUnlockMoreFeatures,
    ]
  );

  const planFooterInfo = useMemo(() => {
    const item = selectedPlans?.[index];
    if (!item) return null;
    const activePlan = availableItems?.premiumDetails;
    const isDisabled = item.isDisabled ?? false;
    if (activePlan === undefined) {
      return 'Product quantities may vary in Lifetime plans. Check details clearly when purchasing.';
    } else if (!item.isDisabled && activePlan.validityType === 'LIFETIME') {
      return 'Buying this ends your current plan and starts this one instantly.';
    } else if (
      !isDisabled &&
      isGridVarient &&
      (activePlan.validityType === 'WEEKLY' ||
        activePlan.validityType === 'MONTHLY')
    ) {
      return 'Buying this plan ends your current plan and starts this one instantly. Product quantities may vary in Lifetime plans. Check details clearly when purchasing.';
    } else {
      return null;
    }
  }, [availableItems?.premiumDetails, index, isGridVarient, selectedPlans]);

  const includedTitle = headerList[index]?.titleText ?? '';

  const showRecurringText = useMemo(() => {
    const item = selectedPlans?.[index];
    if (!item) return false;
    const activePlan = availableItems?.premiumDetails;
    const isSamePlan =
      activePlan?.validityType === item.validityType &&
      activePlan?.groupType === item.groupType;
    return item.isDisabled && isSamePlan && item.type !== 'CONSUMABLE';
  }, [availableItems?.premiumDetails, index, selectedPlans]);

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
            <GestureDetector gesture={panGesture}>
              <ScrollView contentContainerStyle={styles.scrollView}>
                <View style={styles.plansWrap}>{renderedProducts}</View>
                <View style={styles.includedListWrap}>
                  <IncludedTitleWithSeparator includedTitle={includedTitle} />
                  <View style={styles.offerings}>{renderedOffering}</View>
                </View>
              </ScrollView>
            </GestureDetector>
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
          {planFooterInfo ? (
            <StyledText style={styles.endPlanInfo} variant="c1-m">
              {planFooterInfo}
            </StyledText>
          ) : null}
          <PrimaryButton
            isDisabled={isButtonDisabled}
            isLoading={loading}
            label={buttonLabel}
            variant="blueDark"
            onPress={onPressBuyButton}
          />
          {showRecurringText ? (
            <StyledText style={styles.cancelText} variant="c1-m">
              This is a recurring subscription that you can cancel anytime
            </StyledText>
          ) : null}
          <Show when={showTermsOfUse}>
            <Pressable style={styles.termsWrap} onPress={openTermsOfUse}>
              <StyledText style={styles.termsText} variant="c1-m">
                Terms of use
              </StyledText>
            </Pressable>
          </Show>
        </View>
      </View>
      <BottomSheet ref={includedInfoSheetRef}>
        <IncludedInfoSheet
          description={tooltipInfo?.description}
          list={tooltipInfo?.list}
          openFrom="settings"
          source={tooltipInfo?.source}
          title={tooltipInfo?.title ?? ''}
        />
      </BottomSheet>
      <PaymentStatusModals
        buttonLabel={buttonLabel}
        currentPlan={currentPlanForTermsOfUse as SelectedPlan}
        hasInitiatedPurchase={hasInitiatedPurchase}
        isErrorModalVisible={errorModalVisible}
        isPendingModalVisible={pendingModalVisible}
        isSuccessModalVisible={successModalVisible}
        isTermsOfUseVisible={termsOfUseVisible}
        premiumInfoText={premiumInfoText}
        premiumPurchaseTitle={premiumPurchaseTitle}
        selectedPlanGroupType={selectedBasePlan?.groupType ?? ''}
        setIsErrorModalVisible={setErrorModalVisible}
        setIsPendingModalVisible={setPendingModalVisible}
        setIsSuccessModalVisible={() => {}}
        setIsTermsOfUseVisible={setTermsOfUseVisible}
        onPressSuccessButton={onPressSuccessModalActionButton}
      />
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
    </ScreenFrame>
  );
};

export default PremiumTiersScreen;
