import { AnalyticsManager, EventEnum } from '@managers';
import { Linking, Modal, Platform, Pressable, View } from 'react-native';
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
import {
  useFetchAvailableItems,
  useFetchSingleFlowProducts,
  useInterventionQueue,
} from '@hooks';
import {
  useOfferUtils,
  usePurchaseHandler,
  useDropOffTracking,
} from '../../hooks';
import FastImage, { FastImageProps } from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { debounce } from '@utils';
import { fetchProducts } from 'react-native-iap';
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
import { LoaderModal } from '../Pricing/components';
import AnimatedLottieView from 'lottie-react-native';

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
  const loaderLottieRef = useRef<AnimatedLottieView>(null);

  const abExpVariant = useMemo(() => {
    return abExperiment?.abExpVariant ?? 'B';
  }, [abExperiment?.abExpVariant]);
  const { callPurchaseDropOffAPI, purchaseTrackerRef, isRedeemCodeOpened } =
    useDropOffTracking({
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
      sendEvents();
      logEvent(EventEnum.PaymentSuccessPopup, 'Appeared');
    },
    onPendingCallback: () => {
      logPurchaseErrorEvents('Pending, okay button');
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
    const navListener = navigation.addListener('beforeRemove', () => {
      processNextIntervention();
      if (!purchaseTrackerRef.current) {
        callPurchaseDropOffAPI({ fromClose: true });
      }
    });
    return navListener;
  }, [
    callPurchaseDropOffAPI,
    navigation,
    processNextIntervention,
    purchaseTrackerRef,
  ]);

  const debouncedDropOff = useMemo(
    () =>
      debounce(
        'call-drop-off-api',
        (errorCode: string) => callPurchaseDropOffAPI({ errorCode }),
        500
      ),
    [callPurchaseDropOffAPI]
  );

  const offerType = useMemo(
    () =>
      products?.data?.profileLandingConfig?.premiumOfferBubbleMeta?.offerType ??
      '',
    [products?.data?.profileLandingConfig?.premiumOfferBubbleMeta]
  );

  const flowData = useMemo(() => {
    return purchaseProducts?.templateDetails;
  }, [purchaseProducts?.templateDetails]);

  const headerList = useMemo(() => {
    return flowData?.headerList ?? [];
  }, [flowData?.headerList]);

  const offerGroupType = useMemo(() => {
    return headerList?.[0]?.groupType ?? 'SUBSCRIPTION_PLUS';
  }, [headerList]);

  const { data: availableItems } = useFetchAvailableItems();
  const commonMixPanelProperties = useMemo(() => {
    const screen = headerList?.[0]?.headerText ?? '';
    const item = selectedBasePlan;
    const activePlan = availableItems?.premiumDetails;
    return {
      screen,
      offerType,
      type: isTimerOnTop ? 'REMINDER' : 'NORMAL',
      source: route.params.source,
      screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
      screen_ab_exp_name: abExperiment?.abExpName ?? '',
      screen_ab_platform: abExperiment?.abPlatform ?? '',
      // view_type: isGridVarient ? 'grid' : 'concise',
      ...(item && {
        available_for_purchase: item?.isDisabled ? 'no' : 'yes',
        upgrade_tag_visible: item?.upgradeText ? 'yes' : 'no',
        price: item?.price ?? 0,
        groupType: item?.groupType,
        validityType: item?.validityType,
        validityCount: item?.validityCount,
        base_plan_identifier: item?.basePlanIdentifier,
        product_sku_id: item?.productSkuId,
      }),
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
    isTimerOnTop,
    offerType,
    route.params.source,
    selectedBasePlan,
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

  const logPurchaseErrorEvents = useCallback(
    (eventName: string, properties?: Record<string, unknown>) =>
      logEvent(EventEnum.PaymentFailedPopup, eventName, properties),
    [logEvent]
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
      stopLoading,
      logPurchaseErrorEvents,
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
      fetchProducts({ skus: uniqueSkus.consumable });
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

  const logPurchaseScreenEvents = useCallback(
    (eventName: string, properties?: Record<string, unknown>) =>
      logEvent(EventEnum.PremiumOfferScreen, eventName, properties),
    [logEvent]
  );
  const calledOpenEven = useRef(false);
  useEffect(() => {
    if (!calledOpenEven.current && purchaseProducts && abExpVariant) {
      calledOpenEven.current = true;
      setTimeout(() => {
        logPurchaseScreenEvents(
          abExpVariant === 'A' ? 'Screen Opened' : 'Offer Screen Opened'
        );
      }, 500);
    }
  }, [abExpVariant, logPurchaseScreenEvents, purchaseProducts]);
  const onPressGetPremium = () => {
    purchaseTrackerRef.current = true;
    navigation.goBack();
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
    logPurchaseScreenEvents('Buy Button');
    const productSkuId = selectedBasePlan?.productSkuId ?? '';
    const psSubReplacementMode = selectedBasePlan?.psSubReplacementMode;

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
  const onTimeEnd = () => {
    navigation.goBack();
  };

  // const offerExpiryPosition =
  //   purchaseProducts?.templateDetails.otherMeta.offerExpiryPosition ?? '';
  const validateCount = (count: string) => {
    return count === 'inf' ? '\u221E' : count;
  };

  const offerInfo =
    purchaseProducts?.templateDetails?.otherMeta?.itemSelectorText ?? '';
  const parts = offerInfo.split(' ');
  const premiumNameInfo = useMemo(() => parts.slice(2).join(' '), [parts]);
  const offPercentage = useMemo(() => parts.slice(0, 2).join(' '), [parts]);

  useEffect(() => {
    if (
      selectedBasePlan === undefined &&
      purchaseProducts?.productDetails?.length
    ) {
      setSelectedBasePlan(purchaseProducts.productDetails[0]);
    }
  }, [purchaseProducts?.productDetails, selectedBasePlan]);

  const includedInfoSheetRef = useRef<BottomSheetRef>(null);
  const [tooltipInfo, setTooltipInfo] = useState<{
    title: string;
    description?: string;
    list?: string[];
    source?: FastImageProps['source'];
  }>({ title: '' });

  const onPressInfoIcon = useCallback(
    (itemName: string) => {
      logPurchaseScreenEvents('Info Button', {
        info_option: itemName,
      });
      const templateItem = flowData?.items?.find(
        (t) => t.itemName === itemName
      );
      if (templateItem?.tooltipInfo) {
        setTooltipInfo({
          title: templateItem.tooltipInfo.title,
          description: templateItem.tooltipInfo.description,
          source: ICON_MAP[templateItem.itemName],
        });
        includedInfoSheetRef.current?.present();
      }
    },
    [flowData?.items, logPurchaseScreenEvents]
  );

  const renderedOffering = useMemo(() => {
    return selectedBasePlan?.items
      ?.map((planItem) => {
        const item = flowData?.items?.find((t) => t.itemName === planItem.name);
        if (!item) return null;
        const displayInfo = planItem.itemInfo || item.itemInfo;
        return (
          <FeatureRow
            key={planItem.name}
            text={displayInfo}
            icon={
              PREMIUM_INCLUDES_ICON_MAP[planItem.name as PurchasableGroupTypes]
            }
            onPressInfo={() => onPressInfoIcon(planItem.name)}
          />
        );
      })
      .filter(Boolean);
  }, [flowData?.items, onPressInfoIcon, selectedBasePlan?.items]);

  const list = useMemo(
    () => purchaseProducts?.productDetails ?? [],
    [purchaseProducts?.productDetails]
  );

  const onSelectPlan = useCallback(
    (plan: ProductDetails) => {
      logPurchaseScreenEvents('Option Selected', {
        groupType: plan.groupType,
        validityType: plan.validityType,
        validityCount: plan.validityCount,
        base_plan_identifier: plan.basePlanIdentifier,
        product_sku_id: plan.productSkuId,
      });
      if (loading) return;
      setSelectedBasePlan(plan);
    },
    [loading, logPurchaseScreenEvents]
  );

  const renderedProducts = useMemo(
    () =>
      list.map((plan) => {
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
                selectedBasePlan?.basePlanIdentifier === plan.basePlanIdentifier
              }
            />
          </Pressable>
        );
      }),
    [list, onSelectPlan, selectedBasePlan?.basePlanIdentifier]
  );

  const isButtonDisabled = useMemo(() => {
    if (loading) return true;
    return selectedBasePlan?.isDisabled ?? false;
  }, [loading, selectedBasePlan?.isDisabled]);

  const buttonLabel = useMemo(() => {
    const item = selectedBasePlan;
    if (!item) return '';
    if (item?.disabledText) return item?.disabledText;
    if (item?.isDisabled) return 'Your plan is currently active';
    const label = `Get ${
      item.validityType !== 'LIFETIME' ? `${item.labelCount} ` : ''
    }${item.label} ${item.groupType === 'SUBSCRIPTION' ? 'plan ' : ''}for ₹${
      item.price
    }`;
    // const slicedLabel = label.split(' ').slice(0, -2).join(' ');
    return label;
  }, [selectedBasePlan]);

  const headerText = purchaseProducts?.templateDetails.headerText ?? '';
  const bgUrl = purchaseProducts?.templateDetails.otherMeta?.bgUrl;
  const includedTitle = headerList?.[0]?.titleText ?? '';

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
                colors={['#062E37', '#03171C', '#000000']}
                locations={[0, 0.63, 1]}
                style={styles.overlay}
              />
              <View style={styles.fixedImageWrap}>
                <FastImage
                  resizeMode="cover"
                  source={{ uri: bgUrl }}
                  style={styles.overlay}
                />
                <LinearGradient
                  colors={['#05050500', '#0505053D', '#050505BD', '#03171C']}
                  locations={[0.6, 0.7, 0.8, 1]}
                  style={styles.overlay}
                />
                <View style={styles.offInfoWrap}>
                  <FastImage
                    resizeMode="contain"
                    source={ICON_MAP[offerGroupType]}
                    style={styles.premiumIcon}
                  />
                  <View>
                    <StyledText style={styles.offText}>
                      {offPercentage}
                    </StyledText>
                    <StyledText style={styles.premiumText}>
                      {premiumNameInfo}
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
                isDisabled={isButtonDisabled}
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
                    <Pressable
                      onPress={() => {
                        purchaseTrackerRef.current = true;
                        navigation.goBack();
                        logPurchaseScreenEvents('Premium Icon Click', {
                          tier: 'LITE',
                        });
                        navigation.navigate('Monetization', {
                          screen: 'PremiumTiers',
                          params: {
                            groupType: 'SUBSCRIPTION',
                            source: 'Profile Landing Page',
                          },
                        });
                      }}
                    >
                      <FastImage
                        resizeMode="contain"
                        source={ICON_MAP['SUBSCRIPTION']}
                        style={styles.premiumIcons}
                      />
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        purchaseTrackerRef.current = true;
                        navigation.goBack();
                        logPurchaseScreenEvents('Premium Icon Click', {
                          tier: 'PRO',
                        });
                        navigation.navigate('Monetization', {
                          screen: 'PremiumTiers',
                          params: {
                            groupType: 'SUBSCRIPTION_PLUS',
                            source: 'Profile Landing Page',
                          },
                        });
                      }}
                    >
                      <FastImage
                        resizeMode="contain"
                        source={ICON_MAP['SUBSCRIPTION_PLUS']}
                        style={styles.premiumIcons}
                      />
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        purchaseTrackerRef.current = true;
                        navigation.goBack();
                        logPurchaseScreenEvents('Premium Icon Click', {
                          tier: 'MAX',
                        });
                        navigation.navigate('Monetization', {
                          screen: 'PremiumTiers',
                          params: {
                            groupType: 'SUBSCRIPTION_VIP',
                            source: 'Profile Landing Page',
                          },
                        });
                      }}
                    >
                      <FastImage
                        resizeMode="contain"
                        source={ICON_MAP['SUBSCRIPTION_VIP']}
                        style={styles.premiumIcons}
                      />
                    </Pressable>
                  </View>
                  <View>
                    <StyledText style={styles.offText} variant="h-ultra-max">
                      {offPercentage}
                    </StyledText>
                    <StyledText
                      style={styles.premiumText}
                      variant="h-ultra-max"
                    >
                      {premiumNameInfo}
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
          description={tooltipInfo?.description}
          list={tooltipInfo?.list}
          openFrom="settings"
          source={tooltipInfo?.source}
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

export default PremiumOffersScreen;
