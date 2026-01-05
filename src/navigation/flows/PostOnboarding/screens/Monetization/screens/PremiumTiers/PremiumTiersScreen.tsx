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
import { ProductDetails, PurchaseDropOffPayload } from '@api/v1/products/types';
import {
  PaymentPendingModal,
  PaymentSuccessWithInfoModal,
  TermsOfUseModal,
} from '../Pricing/components';
import { IncludeCellProps, Props, SelectedPlan } from './types';
import { colors, dimensions } from '@foundation';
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
  useInterventionQueue,
  usePurchaseDropOffMutation,
} from '@hooks';
import { useOfferUtils, usePurchaseHandler } from '../../hooks';
import AnimatedLottieView from 'lottie-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { debounce } from '@utils';
import { getProducts } from 'react-native-iap';
import {
  getSelectedPlanIdsForPremiumTiers,
  getUniqueSkusForFlow,
} from '../../utils';
import styles from './styles';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IncludedInfoTooltip, PriceInfoCard } from './components';
import FastImage from '@d11/react-native-fast-image';
import { ScrollView } from 'react-native-gesture-handler';

const TICK_COLOR = '#484E36';
const PremiumTiersScreen = ({ navigation, route }: Props) => {
  const carouselRef = useRef<ICarouselInstance>(null);
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const [index, setIndex] = useState(0);
  const [selectedPlans, setSelectedPlans] = useState<SelectedPlan[]>([]);

  const itemsFetchRef = useRef(false);
  const pendingLottieRef = useRef<AnimatedLottieView>(null);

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

  const templateDetails = useMemo(() => {
    return purchaseProducts?.[0]?.templateDetails;
  }, [purchaseProducts]);

  const headerList = useMemo(() => {
    return templateDetails?.headerList ?? [];
  }, [templateDetails?.headerList]);

  const headerTitle = useMemo(() => {
    return headerList[index]?.headerText ?? '';
  }, [headerList, index]);

  // const abExperiment = useMemo(() => {
  //   return purchaseProducts?.abExperiment;
  // }, [purchaseProducts?.abExperiment]);

  // const offerEndTime = useMemo(() => {
  //   return new Date(purchaseProducts?.offerExpiresAt ?? '')?.getTime() || 0;
  // }, [purchaseProducts?.offerExpiresAt]);

  const { processNextIntervention } = useInterventionQueue();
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
  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', () => {
      processNextIntervention();
    });
    return listener;
  }, [navigation, processNextIntervention]);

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
      const planDetails = selectedPlans[index].productDetails;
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
          screen_name: purchaseProducts?.[index].screenName ?? '',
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
      purchaseProducts,
      route.params.source,
      selectedPlans,
      totalBackgroundTime,
    ]
  );

  useEffect(() => {
    const navListener = navigation.addListener('beforeRemove', () => {
      // if (!purchaseTrackerRef.current) {
      //   callPurchaseDropOffAPI({ fromClose: true });
      // }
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
        }
      }
    },
    [debouncedDropOff, stopLoading]
  );

  const selectedBasePlan = selectedPlans?.[index]?.productDetails;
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
  const onIndexChange = useCallback((i: number) => {
    setIndex(i);
  }, []);

  const onProgressChange = useCallback(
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
    if (!currentValidity || !purchaseProducts?.[0]?.productDetails) return map;

    purchaseProducts[0].productDetails.forEach((p) => {
      if (p.validityType === currentValidity) {
        if (!map.has(p.groupType)) {
          map.set(p.groupType, new Set());
        }
        p.items?.forEach((item) => map.get(p.groupType)?.add(item.name));
      }
    });
    return map;
  }, [purchaseProducts, selectedBasePlan?.validityType]);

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
    (plan: ProductDetails, label: string, productDetails: ProductDetails) => {
      // const { validityCount, validityType } = getMetricsFromLabel(label);
      // if (selectedPlans.length > 0)
      // logPurchaseScreenEvents('Option Selected', {
      //   validityCount,
      //   validityType,
      //   groupType: selectedPlans[index]?.productDetails?.groupType,
      //   product_sku_id: productDetails?.productSkuId,
      //   base_plan_identifier: plan.basePlanIdentifier,
      //   price: productDetails?.price ?? 0,
      // });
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
    [index]
  );

  const renderedProducts = useMemo(
    () =>
      purchaseProducts?.[0]?.productDetails
        ?.filter((plan) => plan.groupType === headerList[index]?.groupType)
        ?.map((plan) => (
          <Pressable
            key={plan.basePlanIdentifier}
            style={styles.planCardWrap}
            onPress={() => onSelectPlan(plan, plan.label, plan)}
          >
            <PriceInfoCard
              discountPercentage={plan.discountPercentage}
              duration={plan.label}
              offerPrice={plan.price}
              originalPrice={plan.priceBeforeDiscount}
              title={validateCount(plan.labelCount)}
              isSelected={
                selectedBasePlan?.basePlanIdentifier === plan.basePlanIdentifier
              }
            />
          </Pressable>
        )),
    [
      headerList,
      index,
      onSelectPlan,
      purchaseProducts,
      selectedBasePlan?.basePlanIdentifier,
    ]
  );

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
    ({ item }: { item: { headerImageUrl: string } }) => {
      return (
        <View style={styles.carouselItem}>
          <LinearGradient
            colors={['#F5FFD6', '#FAFFEB', '#DBEEFC']}
            end={{ x: 1, y: 0 }}
            start={{ x: 0, y: 0 }}
            style={styles.bgGradient}
          />
          <FastImage
            resizeMode="contain"
            source={{ uri: item.headerImageUrl }}
            style={styles.headerIcon}
          />
        </View>
      );
    },
    []
  );

  return (
    <ScreenFrame screenName="PremiumTiersScreen">
      <View style={styles.wrapper}>
        <LinearGradient
          colors={['#062E37', '#000000']}
          style={styles.bgGradient}
        />
        <View style={[styles.headerInside, wrapperStyle]}>
          <View style={styles.headerTitle}>
            <StyledText style={styles.screenTitle} variant="h3">
              {headerTitle}
            </StyledText>
            <Pressable style={styles.crossIcon} onPress={onPressClose}>
              <CrossIcon color={colors.common.white} size={16} />
            </Pressable>
          </View>
        </View>
        <View style={styles.bodyWrap}>
          <View style={styles.carouselWrap}>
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
              onProgressChange={onProgressChange}
              onSnapToItem={onIndexChange}
            />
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
              <View style={styles.planTitleWrap}>
                <FastImage
                  source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
                  style={styles.heartDivider}
                />
                <StyledText style={styles.whatsIncluded} variant="b2-m">
                  what’s included
                </StyledText>
                <FastImage
                  source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
                  style={styles.heartDivider}
                />
              </View>
              <View style={styles.offerings}>{renderedOffering}</View>
            </View>
          </ScrollView>
        </View>
        <View style={styles.buttonWrap}>
          <PrimaryButton
            isLoading={loading}
            label={buttonLabel}
            onPress={onPressBuyButton}
          />
          {selectedPlans[index] && Platform.OS === 'android' ? (
            <Pressable style={styles.termsWrap} onPress={openTermsOfUse}>
              <StyledText style={styles.termsText} variant="c1-m">
                Terms of use
              </StyledText>
            </Pressable>
          ) : null}
        </View>
      </View>
      <IncludedInfoTooltip
        description={tooltipInfo?.description ?? ''}
        isVisible={!!tooltipInfo}
        position={tooltipInfo?.position ?? { x: 0, y: 0 }}
        title={tooltipInfo?.title ?? ''}
        onClose={() => setTooltipInfo(null)}
      />
      {selectedPlans[index] ? (
        <Modal statusBarTranslucent transparent visible={termsOfUseVisible}>
          <TermsOfUseModal
            buttonLabel={buttonLabel}
            currentPlan={selectedPlans[index]}
            onClose={closeTermsOfUse}
          />
        </Modal>
      ) : null}
      {/* Modals */}
      <PaymentPendingModal
        ref={pendingLottieRef}
        isModalVisible={pendingModalVisivle}
        onShow={() => pendingLottieRef.current?.play()}
        onClose={() => {
          setPendingModalVisivle(false);
        }}
      />
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={successWithInfoModalVisible}
      >
        <PaymentSuccessWithInfoModal
          groupType={selectedBasePlan?.groupType ?? ''}
          onPressFooterButton={onPressSuccessModalActionButton}
        />
      </Modal>
    </ScreenFrame>
  );
};

export default PremiumTiersScreen;
