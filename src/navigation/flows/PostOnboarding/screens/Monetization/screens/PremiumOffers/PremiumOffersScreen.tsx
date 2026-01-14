import { AnalyticsManager, EventEnum } from '@managers';
import { Linking, Platform, Pressable, View } from 'react-native';
import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  PrimaryButton,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import {
  FlowScreenProductsResponse,
  ProductDetails,
} from '@api/v1/products/types';
import { PaymentStatusModals } from '../../components/PaymentStatusModals';
import { usePurchaseState } from '../Pricing/hooks/usePurchaseState';
import { Props } from './types';
import {
  colors,
  dimensions,
  ICON_MAP,
  PREMIUM_INCLUDES_ICON_MAP,
} from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFetchSingleFlowProducts, useInterventionQueue } from '@hooks';
import {
  useOfferUtils,
  usePurchaseHandler,
  useDropOffTracking,
} from '../../hooks';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { debounce } from '@utils';
import { getProducts } from 'react-native-iap';
import { getUniqueSkusForFlow } from '../../utils';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Timer } from '../OffersScreen/OffersScreen';
import { BlurView } from 'expo-blur';
import { ScrollView } from 'react-native-gesture-handler';
import {
  FeatureRow,
  IncludedInfoSheet,
  IncludedTitleWithSeparator,
  PriceInfoCard,
} from '../PremiumTiers/components';
import { PurchasableGroupTypes } from '@types';
import { useSendAdEvents } from '../Pricing/hooks';

const PremiumOffersScreen = ({ navigation, route }: Props) => {
  const flowName = route.params.flowName;
  const isTimerOnTop = route.params.isTimerOnTop;
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };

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

  const abExpVariant = useMemo(() => {
    return abExperiment?.abExpVariant;
  }, [abExperiment?.abExpVariant]);

  const { callPurchaseDropOffAPI, purchaseTrackerRef } = useDropOffTracking({
    flowName,
    index: 0,
    screenName: purchaseProducts?.screenName ?? '',
    selectedPlans: selectedBasePlan ? [selectedBasePlan] : [],
    source: route.params.source ?? '',
  });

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
      const item = selectedBasePlan;
      if (!item) return;
      sendEvents();
      AnalyticsManager.logEvent({
        eventType: EventEnum.PaymentSuccessPopup,
        eventName: 'Appeared',
        properties: {
          validityCount: item.validityCount,
          validityType: item.validityType,
          groupType: item.groupType,
          product_sku_id: item.productSkuId,
          base_plan_identifier: item.basePlanIdentifier,
          screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
          screen_ab_exp_name: abExperiment?.abExpName ?? '',
          screen_ab_platform: abExperiment?.abPlatform ?? '',
          source: route.params.source,
          price: item?.price ?? 0,
        },
      });
    },
  });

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

  useEffect(() => {
    const navListener = navigation.addListener('beforeRemove', () => {
      if (!purchaseTrackerRef.current) {
        callPurchaseDropOffAPI({ fromClose: true });
      }
    });

    return navListener;
  }, [callPurchaseDropOffAPI, navigation, purchaseTrackerRef]);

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
          return;
        }
        if (errorCode !== 'E_USER_CANCELLED') {
          setErrorModalVisible(true);
        } else {
          purchaseTrackerRef.current = false;
        }
      }
    },
    [
      debouncedDropOff,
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
    if (purchaseProducts) {
      const uniqueSkus = getUniqueSkusForFlow([purchaseProducts]);
      getProducts({ skus: uniqueSkus.consumable });
    }
  }, [purchaseProducts]);

  const offerEndTime = useMemo(() => {
    return new Date(purchaseProducts?.offerExpiresAt ?? '')?.getTime() || 0;
  }, [purchaseProducts?.offerExpiresAt]);

  const onPressSuccessModalActionButton = () => {
    setSuccessModalVisible(false);
    setTimeout(() => {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }, 200);
  };

  const logErrorEvents = useCallback(
    (eventName: string, properties?: Record<string, string>) => {
      const screen = purchaseProducts?.templateDetails?.headerText ?? '';
      const commonProps = {
        screen,
        source: route.params.source,
        // offerType,
        screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
        screen_ab_exp_name: abExperiment?.abExpName ?? '',
        screen_ab_platform: abExperiment?.abPlatform ?? '',
        // price: selectedPlans[index]?.price ?? 0,
        // groupType: selectedPlans[index]?.groupType,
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
      purchaseProducts?.templateDetails?.headerText,
      route.params.source,
    ]
  );
  // grid / concise
  const logPurchaseScreenEvents = useCallback(
    (
      eventName: string,
      properties?: Record<string, string | number | boolean>
    ) => {
      const screen = purchaseProducts?.screenName ?? '';
      const commonProps = {
        screen, //subscription_tier
        source: route.params.source, //Premium Tiers Offer
        screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
        screen_ab_exp_name: abExperiment?.abExpName ?? '',
        screen_ab_platform: abExperiment?.abPlatform ?? '',
        type: isTimerOnTop ? 'REMINDER' : 'NORMAL',
        view_type: abExpVariant === 'A' ? 'grid' : 'concise',
        // available_for_purchase: yes / no
        // upgrade_tag_visible: yes / no
        // is_discounted_offer: yes / no
        // existing_plan_groupType
        // existing_plan_tier
        // existing_plan_base_plan_identifier
        // existing_plan_product_sku_id
        // existing_plan_validityType
        // existing_plan_validityCount
        // existing_plan_autorenewal_status: active / cancelled / NA"
      };
      AnalyticsManager.logEvent({
        eventType: EventEnum.PremiumOfferScreen,
        eventName,
        properties: { ...commonProps, ...(properties ?? {}) },
      });
    },
    [
      abExpVariant,
      abExperiment?.abExpName,
      abExperiment?.abExpVariant,
      abExperiment?.abPlatform,
      isTimerOnTop,
      purchaseProducts?.screenName,
      route.params.source,
    ]
  );
  const calledOpenEven = useRef(false);
  useEffect(() => {
    if (!calledOpenEven.current && purchaseProducts && abExperiment) {
      calledOpenEven.current = true;
      setTimeout(() => {
        logPurchaseScreenEvents(
          abExperiment?.abExpVariant === 'A'
            ? 'Screen Opened'
            : 'Offer Screen Opened'
        );
      }, 300);
    }
  }, [
    abExperiment,
    abExperiment?.abExpVariant,
    logPurchaseScreenEvents,
    purchaseProducts,
  ]);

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
    logPurchaseScreenEvents('Offer Screen CTA Click');
    navigation.navigate('Monetization', {
      screen: 'PremiumTiers',
      params: {
        groupType: 'SUBSCRIPTION',
        source: 'Profile Landing Page',
      },
    });
  };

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

  useEffect(() => {
    if (
      selectedBasePlan === undefined &&
      purchaseProducts?.productDetails?.length
    ) {
      setSelectedBasePlan(purchaseProducts.productDetails[0]);
    }
  }, [purchaseProducts?.productDetails, selectedBasePlan]);

  const flowData = useMemo(() => {
    return purchaseProducts?.templateDetails;
  }, [purchaseProducts?.templateDetails]);

  const includedInfoSheetRef = useRef<BottomSheetRef>(null);
  const [tooltipInfo, setTooltipInfo] = useState<{
    title: string;
    description: string;
  }>({ description: '', title: '' });

  const onPressInfoIcon = useCallback(
    (itemName: string) => {
      const templateItem = flowData?.items?.find(
        (t) => t.itemName === itemName
      );
      if (templateItem?.tooltipInfo) {
        setTooltipInfo({
          title: templateItem.tooltipInfo.title,
          description: templateItem.tooltipInfo.description,
        });
        includedInfoSheetRef.current?.present();
      }
    },
    [flowData?.items]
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
          <FeatureRow
            key={item.itemName}
            text={displayInfo}
            icon={
              PREMIUM_INCLUDES_ICON_MAP[item.itemName as PurchasableGroupTypes]
            }
            onPressInfo={() => onPressInfoIcon(item.itemName)}
          />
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

  const includedTitle = 'what’s included'; // headerList[index]?.titleText ?? '';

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
        {abExpVariant === 'A' ? (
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
                    <StyledText style={styles.offText}>
                      {offPercentage}
                    </StyledText>
                    <StyledText style={styles.premiumText}>
                      {`All Premium`}
                    </StyledText>
                  </View>
                </View>
              </View>
              <View style={styles.plansWrap}>{renderedProducts}</View>
              <View style={styles.includedListWrap}>
                <IncludedTitleWithSeparator includedTitle={includedTitle} />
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
      <BottomSheet ref={includedInfoSheetRef}>
        <IncludedInfoSheet
          description={tooltipInfo?.description ?? ''}
          openFrom="settings"
          title={tooltipInfo?.title ?? ''}
        />
      </BottomSheet>
      <PaymentStatusModals
        isErrorModalVisible={errorModalVisible}
        isPendingModalVisible={pendingModalVisible}
        isSuccessModalVisible={successModalVisible}
        premiumPurchaseTitle={premiumPurchaseTitle}
        selectedPlanGroupType={selectedBasePlan?.groupType ?? ''}
        setIsErrorModalVisible={setErrorModalVisible}
        setIsPendingModalVisible={setPendingModalVisible}
        setIsSuccessModalVisible={setSuccessModalVisible}
        onPressSuccessButton={onPressSuccessModalActionButton}
      />
    </ScreenFrame>
  );
};

export default PremiumOffersScreen;
