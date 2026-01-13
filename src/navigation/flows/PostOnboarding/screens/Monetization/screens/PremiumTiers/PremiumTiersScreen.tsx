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
import {
  ICON_MAP,
  PREMIUM_ICON_MAP,
  PREMIUM_INCLUDES_ICON_MAP,
  colors,
  dimensions,
} from '@foundation';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useFetchInitData, useFetchSingleFlowProducts } from '@hooks';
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
import { getProducts } from 'react-native-iap';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  FeatureRow,
  IncludedInfoSheet,
  IncludedTitleWithSeparator,
  PriceInfoCard,
} from './components';
import { PaymentStatusModals } from '../../components/PaymentStatusModals';
import FastImage, { FastImageProps } from '@d11/react-native-fast-image';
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
import { usePurchaseState } from '../Pricing/hooks/usePurchaseState';
import {
  generatePlanLabelInfoForFlow,
  getSelectedPlanIdsForPremiumTiers,
  getUniqueSkusForFlow,
} from '../../utils';
import { SelectedPlan } from '../../types';
import { LoaderModal } from '../Pricing/components';
import AnimatedLottieView from 'lottie-react-native';

const TICK_COLOR = '#484E36';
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
    },
  });

  const calledOpenEven = useRef(false);
  const callOpenEvent = useCallback(
    (ind: number) => {
      console.log('ind', ind);
      if (!calledOpenEven.current && purchaseProducts.length > 0) {
        calledOpenEven.current = true;
      }
    },
    [purchaseProducts.length]
  );

  const { callPurchaseDropOffAPI, purchaseTrackerRef } = useDropOffTracking({
    flowName,
    index,
    screenName: flowData?.screenName ?? '',
    selectedPlans,
    source: route.params.source ?? '',
  });

  const logErrorEvents = useCallback(
    (eventName: string, properties?: Record<string, string>) => {
      console.log('eventName', eventName, properties);
    },
    []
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
        // isPaymentInPending.current = pending;
        debouncedDropOff(errorCode);
        stopLoading();
        if (pending) {
          setPendingModalVisible(true);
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
          setErrorModalVisible(true);
        } else {
          purchaseTrackerRef.current = false;
          setErrorModalVisible(false);
        }
      }
    },
    [
      debouncedDropOff,
      logErrorEvents,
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
      getProducts({ skus: uniqueSkus.consumable });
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
      const diff = Math.abs(absoluteProgress - roundedIndex);
      if (diff < 0.4) {
        setIndex((prev) => {
          if (prev !== roundedIndex) return roundedIndex;
          return prev;
        });
      }
    },
    []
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

  const includedInfoSheetRef = useRef<BottomSheetRef>(null);
  const [tooltipInfo, setTooltipInfo] = useState<{
    title: string;
    description?: string;
    list?: string[];
    source?: FastImageProps['source'];
  }>({ title: '' });

  const onPressInfoIcon = useCallback(
    (itemName: string) => {
      console.log(itemName);
      if (itemName === 'FROM_PREMIUM_INCLUDES') {
        const premiumPlan = flowData?.productDetails?.find(
          (p) => p.groupType === 'SUBSCRIPTION'
        );
        setTooltipInfo({
          title: 'Everything from Premium includes',
          list: premiumPlan?.items?.map((i) => i.itemInfo) ?? [],
          source: PREMIUM_ICON_MAP.SUBSCRIPTION,
        });
        includedInfoSheetRef.current?.present();
      } else if (itemName === 'FROM_PREMIUM_PLUS_INCLUDES') {
        const plusPlan = flowData?.productDetails?.find(
          (p) => p.groupType === 'SUBSCRIPTION_PLUS'
        );
        console.log('plusPlan', plusPlan);
        setTooltipInfo({
          title: 'Everything from Premium plus includes',
          list: plusPlan?.items?.map((i) => i.itemInfo) ?? [],
          source: PREMIUM_ICON_MAP.SUBSCRIPTION_PLUS,
        });
        includedInfoSheetRef.current?.present();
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
    [flowData?.productDetails, templateDetails?.items]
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
    return false;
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

  const onPressUnlockMoreFeatures = (newIndex: number) => {
    carouselRef.current?.scrollTo({
      index: newIndex,
      animated: true,
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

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
      renderHeaderTile,
      renderedTierwiseProducts,
      getShowTick,
      headerList,
      visibleOfferings,
      onPressInfoIcon,
      selectedPlans,
    ]
  );

  const isPlanForUpgrade = useMemo(() => {
    return selectedPlans[index]?.isUpgradable ?? false;
  }, [index, selectedPlans]);

  const planEndInfo = useMemo(() => {
    return 'Buying this ends your current plan and starts this one instantly.';
  }, []);
  const includedTitle = headerList[index]?.titleText ?? '';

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

const TIER_ORDER = {
  SUBSCRIPTION: 0,
  SUBSCRIPTION_PLUS: 1,
  SUBSCRIPTION_VIP: 2,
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
  onPressInfoIcon,
  onPressUnlockMoreFeatures,
  selectedPlan,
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
  onPressInfoIcon: (itemName: string) => void;
  onPressUnlockMoreFeatures: (index: number) => void;
  selectedPlan?: ProductDetails;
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
    return visibleOfferings
      .filter(({ itemName }) => {
        if (itemName === 'HEADER_TITLE_ROW') return false;
        if (!getShowTick(itemName, tierIndex)) return false;
        return Object.entries(TIER_ORDER).every(([type, rank]) => {
          if (rank >= tierRank) return true;
          const idx = tierIndexMap[type];
          return idx === undefined || !getShowTick(itemName, idx);
        });
      })
      .map((item) => {
        const matchingItem = selectedPlan?.items?.find(
          (planItem) => planItem.name === item.itemName
        );
        return {
          ...item,
          itemInfo: matchingItem?.itemInfo ?? item.itemInfo,
        };
      });
  }, [
    visibleOfferings,
    tierIndex,
    tierRank,
    tierIndexMap,
    getShowTick,
    selectedPlan,
  ]);

  const includedTitle = headerList[tierIndex]?.titleText ?? '';
  const upgradeText: string | undefined = TIER_UPGRADE_TEXT[tierType];
  const nextTierIndex = useMemo(() => {
    const nextRank = tierRank + 1;
    const nextType = Object.entries(TIER_ORDER).find(
      ([, rank]) => rank === nextRank
    )?.[0];
    return nextType ? tierIndexMap[nextType] : undefined;
  }, [tierRank, tierIndexMap]);

  const unlockMoreList = useMemo(() => {
    if (nextTierIndex === undefined) return [];

    return visibleOfferings
      .filter(({ itemName }) => {
        if (itemName === 'HEADER_TITLE_ROW') return false;
        const inNext = getShowTick(itemName, nextTierIndex);
        const inCurrent = getShowTick(itemName, tierIndex);
        return inNext && !inCurrent;
      })
      .map((item) => item.itemName as PurchasableGroupTypes);
  }, [nextTierIndex, visibleOfferings, getShowTick, tierIndex]);

  const pressPremiumIncludes =
    tierType === 'SUBSCRIPTION_PLUS'
      ? 'FROM_PREMIUM_INCLUDES'
      : tierType === 'SUBSCRIPTION_VIP'
      ? 'FROM_PREMIUM_PLUS_INCLUDES'
      : '';

  const onPressUnlockMore = () => {
    onPressUnlockMoreFeatures(tierType === 'SUBSCRIPTION' ? 1 : 2);
  };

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
                  showGradientText
                  text={upgradeText}
                  icon={
                    PREMIUM_INCLUDES_ICON_MAP[tierType as PurchasableGroupTypes]
                  }
                  onPressInfo={() => onPressInfoIcon(pressPremiumIncludes)}
                />
              ) : null}
              {featuresToDisplay.map(({ itemName, itemInfo }) => (
                <FeatureRow
                  key={itemName}
                  text={itemInfo}
                  icon={
                    PREMIUM_INCLUDES_ICON_MAP[itemName as PurchasableGroupTypes]
                  }
                  onPressInfo={() => onPressInfoIcon(itemName)}
                />
              ))}
            </View>
            {unlockMoreList.length > 0 ? (
              <Pressable
                style={styles.unlockMoreWrap}
                onPress={onPressUnlockMore}
              >
                <LinearGradient
                  colors={['#042730', '#0D596F']}
                  style={styles.bgGradient}
                />
                <View style={styles.unlockMoreContent}>
                  <StyledText style={styles.unlockMoreText}>
                    {`🔓 Unlock ${unlockMoreList.length} more features for best value`}
                  </StyledText>
                  <View style={styles.unlockMoreIconWrap}>
                    {unlockMoreList.map((item) => (
                      <FastImage
                        key={item}
                        resizeMode="contain"
                        style={styles.featureRowIcon}
                        source={
                          PREMIUM_INCLUDES_ICON_MAP[
                            item as PurchasableGroupTypes
                          ]
                        }
                      />
                    ))}
                  </View>
                  <View style={styles.unlockMoreBottom}>
                    <LinearGradient
                      end={{ x: 1, y: 0 }}
                      start={{ x: 0, y: 0 }}
                      style={styles.bgGradient}
                      colors={
                        tierType === 'SUBSCRIPTION_PLUS'
                          ? ['#AC86E9', '#D6DEFF']
                          : ['#728ADB', '#D6DEFF']
                      }
                    />
                    <FastImage
                      resizeMode="contain"
                      style={styles.unlockMoreIcon}
                      source={
                        tierType === 'SUBSCRIPTION_PLUS'
                          ? require('@images/premium-icons/max-text.webp')
                          : require('@images/premium-icons/pro-text.webp')
                      }
                    />
                  </View>
                </View>
              </Pressable>
            ) : null}
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
};

export default PremiumTiersScreen;
