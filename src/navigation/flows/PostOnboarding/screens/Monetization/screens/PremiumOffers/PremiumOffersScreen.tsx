import { AnalyticsManager, EventEnum } from '@managers';
import {
  AppState,
  AppStateStatus,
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
} from '@components';
import {
  FlowScreenProductsResponse,
  ProductDetails,
  PurchaseDropOffPayload,
} from '@api/v1/products/types';
import {
  PaymentPendingModal,
  PaymentSuccessWithInfoModal,
} from '../Pricing/components';
import { Props } from './types';
import { colors, dimensions, ICON_MAP } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFetchSingleFlowProducts, usePurchaseDropOffMutation } from '@hooks';
import { useOfferUtils, usePurchaseHandler } from '../../hooks';

import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { debounce } from '@utils';
import { getProducts } from 'react-native-iap';
import { getUniqueSkusForFlow } from '../../utils';
import styles from './styles';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Timer } from '../OffersScreen/OffersScreen';
import { BlurView } from 'expo-blur';
import { ScrollView } from 'react-native-gesture-handler';
import { IncludedInfoTooltip, PriceInfoCard } from '../PremiumTiers/components';

const PremiumOffersScreen = ({ navigation, route }: Props) => {
  const flowName = route.params.flowName;
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };

  const pendingLottieRef = useRef<AnimatedLottieView>(null);
  const [selectedBasePlan, setSelectedBasePlan] = useState<ProductDetails>();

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

  const purchaseProducts: FlowScreenProductsResponse | null = useMemo(() => {
    const flowDetails = products?.data?.flowDetails?.[flowName] ?? [];
    return flowDetails[0] ?? null;
  }, [flowName, products]);

  const abExperiment = useMemo(() => {
    return purchaseProducts?.abExperiment;
  }, [purchaseProducts?.abExperiment]);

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
  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', () => {
      // processNextIntervention();
    });
    return listener;
  }, [navigation]);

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
  }, [
    // abExperiment?.abExpName,
    // abExperiment?.abExpVariant,
    // abExperiment?.abPlatform,
    // flowName,
    openWithInfoSuccessModal,
    // selectedBasePlan?.abExperiment?.abExpName,
    // selectedBasePlan?.abExperiment?.abExpVariant,
    // selectedBasePlan?.abExperiment?.abPlatform,
    // selectedBasePlan?.groupType,
    // selectedBasePlan?.validityCount,
    // selectedBasePlan?.validityType,
    // selectedBasePlan?.price,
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
      markPurchaseDropoff,
      purchaseProducts?.screenName,
      route.params.source,
      selectedBasePlan,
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
    if (purchaseProducts) {
      const uniqueSkus = getUniqueSkusForFlow([purchaseProducts]);
      getProducts({ skus: uniqueSkus.consumable });
    }
  }, [purchaseProducts]);

  const offerEndTime = useMemo(() => {
    return new Date(purchaseProducts?.offerExpiresAt ?? '')?.getTime() || 0;
  }, [purchaseProducts?.offerExpiresAt]);

  const onPressSuccessModalActionButton = () => {
    closeWithInfoSuccessModal();
    setTimeout(() => {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }, 200);
  };

  // const callBuyButtonEvent = useCallback(() => {
  //   AnalyticsManager.logEvent({
  //     eventType: EventEnum.PremiumOfferScreen,
  //     eventName: 'Buy Button',
  //     properties: {
  //       screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
  //       screen_ab_exp_name: abExperiment?.abExpName ?? '',
  //       screen_ab_platform: abExperiment?.abPlatform ?? '',
  //       product_ab_exp_variant:
  //         selectedBasePlan?.abExperiment?.abExpVariant ?? '',
  //       option: selectedBasePlan?.validityType ?? '',
  //       product_ab_exp_name: selectedBasePlan?.abExperiment?.abExpName ?? '',
  //       product_ab_platform: selectedBasePlan?.abExperiment?.abPlatform ?? '',
  //       source: flowName,
  //       price: selectedBasePlan?.price ?? 0,
  //     },
  //   });
  // }, [
  //   abExperiment?.abExpName,
  //   abExperiment?.abExpVariant,
  //   abExperiment?.abPlatform,
  //   flowName,
  //   selectedBasePlan?.abExperiment?.abExpName,
  //   selectedBasePlan?.abExperiment?.abExpVariant,
  //   selectedBasePlan?.abExperiment?.abPlatform,
  //   selectedBasePlan?.validityType,
  //   selectedBasePlan?.price,
  // ]);

  const onPressGetPremium = () => {
    navigation.navigate('Monetization', {
      screen: 'PremiumTiers',
      params: {
        groupType: 'SUBSCRIPTION',
        source: 'Profile Landing Page',
      },
    });
  };

  const onPressBuyButton = async () => {
    // callBuyButtonEvent();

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
  const onTimeEnd = () => {
    // navigation.goBack();
  };

  // const offerExpiryPosition =
  //   purchaseProducts?.templateDetails.otherMeta.offerExpiryPosition ?? '';
  const validateCount = (count: string) => {
    return count === 'inf' ? '\u221E' : count;
  };

  const offPercentage = useMemo(
    () => `${selectedBasePlan?.discountText ?? ''}`,
    [selectedBasePlan?.discountText]
  );

  const firstTimeRef = useRef(true);
  useEffect(() => {
    if (firstTimeRef.current) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PremiumOfferScreen,
        eventName: 'Screen Opened',
        properties: {
          screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
          screen_ab_exp_name: abExperiment?.abExpName ?? '',
          screen_ab_platform: abExperiment?.abPlatform ?? '',
          source: flowName,
        },
      });
      firstTimeRef.current = false;
    }
  }, [
    abExperiment?.abExpName,
    abExperiment?.abExpVariant,
    abExperiment?.abPlatform,
    flowName,
  ]);

  useEffect(() => {
    if (
      selectedBasePlan === undefined &&
      purchaseProducts?.productDetails?.length
    ) {
      setSelectedBasePlan(purchaseProducts.productDetails[0]);
    }
  }, [purchaseProducts?.productDetails, selectedBasePlan]);

  const [tooltipInfo, setTooltipInfo] = useState<{
    title: string;
    description: string;
    position: { x: number; y: number };
  } | null>(null);
  const iconRefs = useRef<{ [key: string]: View | null }>({});

  const flowData = useMemo(() => {
    return purchaseProducts.templateDetails;
  }, [purchaseProducts]);

  const onPressInfoIcon = useCallback(
    (itemName: string) => {
      const ref = iconRefs.current[itemName];
      const templateItem = flowData?.items?.find(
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
    [flowData]
  );

  const renderedOffering = useMemo(() => {
    return flowData?.items
      ?.filter((item) => {
        return selectedBasePlan?.items?.some(
          (planItem) => planItem.name === item.itemName
        );
      })
      ?.map((item) => {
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
              </View>
            </View>
          </View>
        );
      });
  }, [flowData?.items, onPressInfoIcon, selectedBasePlan?.items]);

  const list = useMemo(
    () => purchaseProducts?.productDetails ?? [],
    [purchaseProducts?.productDetails]
  );
  //TODO: fix this

  const onSelectPlan = useCallback((plan: ProductDetails) => {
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
    // setSelectedPlans((prevData) => {
    //   const newData = [...prevData];
    //   newData[index] = plan;
    //   return newData;
    // });
    //
    //   if (loading) return;
    //   AnalyticsManager.logEvent({
    //     eventType: EventEnum.PremiumOfferScreen,
    //     eventName: 'Option Selected',
    //     properties: {
    //       option: plan.validityType,
    //       screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
    //       screen_ab_exp_name: abExperiment?.abExpName ?? '',
    //       screen_ab_platform: abExperiment?.abPlatform ?? '',
    //       product_ab_exp_variant: plan?.abExperiment?.abExpVariant ?? '',
    //       product_ab_exp_name: plan?.abExperiment?.abExpName ?? '',
    //       product_ab_platform: plan?.abExperiment?.abPlatform ?? '',
    //       source: flowName,
    //       price: plan?.price ?? 0,
    //     },
    //   });
    setSelectedBasePlan(plan);
  }, []);

  const renderedProducts = useMemo(
    () =>
      list
        ?.filter((plan) => plan.groupType === 'SUBSCRIPTION_VIP')
        .map((plan) => {
          const priceToRender =
            (plan?.pricePerUnit ?? 0) > 0 ? plan.pricePerUnit : plan.price;
          return (
            <Pressable
              key={plan.basePlanIdentifier}
              style={styles.planCardWrap}
              onPress={() => onSelectPlan(plan)}
            >
              <PriceInfoCard
                discountPercentage={plan.discountPercentage}
                duration={plan.label}
                offerPrice={priceToRender}
                originalPrice={plan.priceBeforeDiscount}
                suffixToRender={plan.pricePerUnitSuffix}
                title={validateCount(plan.labelCount)}
                isSelected={
                  selectedBasePlan?.basePlanIdentifier ===
                  plan.basePlanIdentifier
                }
              />
            </Pressable>
          );
        }),
    [list, onSelectPlan, selectedBasePlan?.basePlanIdentifier]
  );

  const buttonLabel = useMemo(() => {
    return `Get ${
      selectedBasePlan?.labelCount === 'inf' ? '' : selectedBasePlan?.labelCount
    } ${selectedBasePlan?.label} for ₹${selectedBasePlan?.price}`;
  }, [
    selectedBasePlan?.label,
    selectedBasePlan?.labelCount,
    selectedBasePlan?.price,
  ]);

  const headerText = 'WELCOME OFFER'; //purchaseProducts?.templateDetails.headerText ?? ''
  const bgUrl =
    purchaseProducts?.templateDetails.otherMeta?.bgUrl ??
    'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/purchase-assets/weekend-offer-bg.webp';
  const userType: 'A' | 'B' = 'A';

  return (
    <ScreenFrame screenName="OffersScreen">
      <View style={styles.wrapper}>
        <View style={[styles.headerInside, wrapperStyle]}>
          <View style={styles.headerTitle}>
            <StyledText style={styles.welcomeOffer}>{headerText}</StyledText>
            <Pressable style={styles.crossIcon} onPress={onPressClose}>
              <CrossIcon color={colors.common.white} size={16} />
            </Pressable>
          </View>
        </View>
        {userType === 'A' ? (
          <View style={styles.insideWrap}>
            <ScrollView
              contentContainerStyle={styles.scrollView}
              showsVerticalScrollIndicator={false}
            >
              <LinearGradient
                colors={['#062E37', '#000000']}
                style={styles.overlay}
              />
              <View style={styles.fixedImageWrap}>
                <FastImage
                  resizeMode="cover"
                  source={{ uri: bgUrl }}
                  style={styles.overlay}
                />
                <LinearGradient
                  colors={['#05050500', '#0505053D', '#050505BD', '#021B22']}
                  locations={[0.6, 0.7, 0.8, 1]}
                  style={styles.overlay}
                />
                <View style={styles.offInfoWrap}>
                  <FastImage
                    resizeMode="contain"
                    source={ICON_MAP['SUBSCRIPTION_VIP']}
                    style={styles.premiumIcon}
                  />
                  <View>
                    <StyledText style={styles.offText} variant="h-ultra">
                      {offPercentage}
                    </StyledText>
                    <StyledText style={styles.premiumText} variant="h-ultra">
                      {`All Premium`}
                    </StyledText>
                  </View>
                </View>
              </View>
              <View style={styles.plansWrap}>{renderedProducts}</View>
              <View style={styles.includedListWrap}>
                <View style={styles.planTitleWrap}>
                  <FastImage
                    resizeMode="contain"
                    source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
                    style={styles.heartDivider}
                  />
                  <StyledText style={styles.whatsIncluded} variant="b2-m">
                    what’s included
                  </StyledText>
                  <FastImage
                    resizeMode="contain"
                    source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
                    style={styles.heartDivider}
                  />
                </View>
                <View style={styles.offerings}>{renderedOffering}</View>
              </View>
            </ScrollView>
            <View style={styles.bottomContainer}>
              <PrimaryButton
                isLoading={loading}
                label={buttonLabel}
                onPress={onPressBuyButton}
              />
              <Show when={!!purchaseProducts?.offerExpiresAt}>
                <Timer
                  color={colors.common.white}
                  timeInMs={offerEndTime - Date.now()}
                  onTimeEnd={onTimeEnd}
                />
              </Show>
            </View>
          </View>
        ) : (
          <View style={styles.insideWrap}>
            <View style={styles.headerWrapper}>
              <View style={styles.insideWrap}>
                <FastImage
                  resizeMode="cover"
                  source={{ uri: bgUrl }}
                  style={styles.overlay}
                />
                <LinearGradient
                  colors={['#05050500', '#05050566', '#050505CC', '#000000']}
                  locations={[0.55, 0.66, 0.8, 1]}
                  style={styles.overlay}
                />
                <View style={styles.offInfoWrap}>
                  <View style={styles.premiumIconWrap}>
                    <BlurView
                      experimentalBlurMethod="dimezisBlurView"
                      intensity={10}
                      style={styles.overlay}
                      tint="systemChromeMaterialLight"
                    />
                    <FastImage
                      resizeMode="contain"
                      source={ICON_MAP['SUBSCRIPTION']}
                      style={styles.premiumIcons}
                    />
                    <FastImage
                      resizeMode="contain"
                      source={ICON_MAP['SUBSCRIPTION_PLUS']}
                      style={styles.premiumIcons}
                    />
                    <FastImage
                      resizeMode="contain"
                      source={ICON_MAP['SUBSCRIPTION_VIP']}
                      style={styles.premiumIcons}
                    />
                  </View>
                  <View>
                    <StyledText style={styles.offText} variant="h-ultra-max">
                      {offPercentage}
                    </StyledText>
                    <StyledText
                      style={styles.premiumText}
                      variant="h-ultra-max"
                    >
                      {`All Premium`}
                    </StyledText>
                  </View>
                </View>
              </View>
            </View>
            <View style={styles.bottomContainer}>
              <PrimaryButton
                isLoading={loading}
                label={'Get premium'}
                onPress={onPressGetPremium}
              />
              <Show when={!!purchaseProducts?.offerExpiresAt}>
                <Timer
                  color={colors.common.white}
                  timeInMs={offerEndTime - Date.now()}
                  onTimeEnd={onTimeEnd}
                />
              </Show>
            </View>
          </View>
        )}
      </View>
      <IncludedInfoTooltip
        description={tooltipInfo?.description ?? ''}
        isVisible={!!tooltipInfo}
        position={tooltipInfo?.position ?? { x: 0, y: 0 }}
        title={tooltipInfo?.title ?? ''}
        onClose={() => setTooltipInfo(null)}
      />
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

export default PremiumOffersScreen;
