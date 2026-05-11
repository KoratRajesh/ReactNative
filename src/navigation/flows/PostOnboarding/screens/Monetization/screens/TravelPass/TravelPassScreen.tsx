import {
  FlowScreenProductsResponse,
  ProductDetails,
  PurchaseDropOffPayload,
} from '@api/v1/products/types';
import {
  CrossIcon,
  OutlinedText,
  PrimaryButton,
  ScreenFrame,
  ShareIcon,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import {
  useFetchAvailableItems,
  useFetchSingleFlowProducts,
  usePurchaseDropOffMutation,
} from '@hooks';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { AnalyticsManager, EventEnum } from '@managers';
import { PauseInfoModal } from '@navigation/flows/Common';
import { useQueryClient } from '@providers';
import { useFocusEffect } from '@react-navigation/native';
import { QueryKeyGenerator, debounce } from '@utils';
import { formatExpiryDate } from '@utils/utility';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppState,
  AppStateStatus,
  Linking,
  Modal,
  Platform,
  Pressable,
  View,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { fetchProducts } from 'react-native-iap';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useOfferUtils, usePurchaseHandler } from '../../hooks';
import { getSelectedPlanIdsForFlow } from '../../utils';
import getUniqueSkusForFlow from '../../utils/getUniqueSkusForFlow';
import {
  LoaderModal,
  PaymentFailedModal,
  PaymentPendingModal,
  PaymentSuccessWithInfoModal,
  PriceCard,
  SaveChip,
  TermsOfUseModal,
} from '../Pricing/components';
import { useSendAdEvents } from '../Pricing/hooks';
import styles from './styles';
import type { Props, SelectedPlan } from './types';

const headerGradient = ['#EDF6FF', '#B8E3FF'];

const TravelPassScreen = ({ navigation, route }: Props) => {
  const { data: availableItems } = useFetchAvailableItems();
  const flowName = ProductFlow.TravelPass;

  // Reference to the loader animation
  const loaderLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to track if user attempted to buy anything, we could have used the state isPlanChanged, but in case of payment failures, it won't be useful
  const purchaseTrackerRef = useRef(false);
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

  const [selectedBasePlan, setSelectedBasePlan] = useState<ProductDetails>();
  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [errorModalVisivle, setErrorModalVisivle] = useState(false);
  const [termsOfUseVisible, setTermsOfUseVisible] = useState(false);
  const openTermsOfUseModal = useCallback(() => setTermsOfUseVisible(true), []);
  const closeTermsOfUseModal = useCallback(
    () => setTermsOfUseVisible(false),
    []
  );

  const [successModalVisivle, setSuccessModalVisivle] = useState(false);
  const [loading, setLoading] = useState(false);
  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);

  const logPurchaseScreenEvents = useCallback(
    (
      eventName: string,
      properties?: Record<string, string | number>,
      eventType?: EventEnum,
      planDetails?: ProductDetails
    ) => {
      const screen = 'Travel pass';
      const currentPlan = planDetails || selectedBasePlan;
      const currentGroupType = currentPlan?.groupType;
      const commonProps = {
        screen,
        source: route.params.source,
        screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
        screen_ab_exp_name: abExperiment?.abExpName ?? '',
        screen_ab_platform: abExperiment?.abPlatform ?? '',
        base_plan_identifier: currentPlan?.basePlanIdentifier ?? '',
        product_sku_id: currentPlan?.productSkuId ?? '',
        validityCount: currentPlan?.validityCount,
        validityType: currentPlan?.validityType,
        groupType: currentGroupType,
        price: currentPlan?.price ?? 0,
      };
      AnalyticsManager.logEvent({
        eventType: eventType || EventEnum.PurchaseOptionsScreen,
        eventName,
        properties: { ...commonProps, ...(properties ?? {}) },
      });
    },
    [
      abExperiment?.abExpName,
      abExperiment?.abExpVariant,
      abExperiment?.abPlatform,
      route.params.source,
      selectedBasePlan,
    ]
  );

  const { sendEvents } = useSendAdEvents();
  const { mutateAsync: markPurchaseDropoff } = usePurchaseDropOffMutation({});
  const [totalBackgroundTime, setTotalBackgroundTime] = useState(0);
  const appState = useRef(AppState.currentState);
  const backgroundStartTime = useRef<number | null>(null);
  const openPurchaseScreen = useRef(false);
  useEffect(() => {
    if (openPurchaseScreen.current) return;
    logPurchaseScreenEvents('Opened');
    openPurchaseScreen.current = true;
    //eslint-disable-next-line
  }, []);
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
        // const otherUserId = route.params.otherUserId;
        const dropOffPayload: PurchaseDropOffPayload = {
          drop_off_type,
          flow_name: ProductFlow.TravelPass,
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
      purchaseProducts,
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
          logPurchaseScreenEvents(
            'Payment pending',
            {
              reason: error ?? '',
              errorCode,
            },
            EventEnum.PaymentFailedPopup
          );
          return;
        }

        logPurchaseScreenEvents(
          'Appeared',
          {
            reason: error ?? '',
            errorCode,
          },
          EventEnum.PaymentFailedPopup
        );
        if (errorCode !== 'E_USER_CANCELLED') {
          setErrorModalVisivle(true);
        } else {
          purchaseTrackerRef.current = false;
          setErrorModalVisivle(false);
        }
      }
    },
    [debouncedDropOff, logPurchaseScreenEvents, stopLoading]
  );

  const queryClient = useQueryClient();
  const refetchProfiles = useCallback(() => {
    queryClient.invalidateQueries({
      queryKey: QueryKeyGenerator.ShortcutPendingMatches(),
    });
  }, [queryClient]);

  const onSuccess = useCallback(() => {
    stopLoading();
    const currentGroupType = selectedBasePlan?.groupType;
    if (currentGroupType === 'SHORTCUT_PROFILE') {
      refetchProfiles();
    }
    purchaseTrackerRef.current = true;
    sendEvents();
    AnalyticsManager.logEvent({
      eventType: EventEnum.PaymentSuccessPopup,
      eventName: 'Appeared',
      properties: {
        validityCount: selectedBasePlan?.validityCount,
        validityType: selectedBasePlan?.validityType,
        groupType: currentGroupType,
        product_sku_id: selectedBasePlan?.productSkuId,
        base_plan_identifier: selectedBasePlan?.basePlanIdentifier,
        screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
        screen_ab_exp_name: abExperiment?.abExpName ?? '',
        screen_ab_platform: abExperiment?.abPlatform ?? '',
        source: route.params.source,
        price: selectedBasePlan?.price ?? 0,
      },
    });
    setSuccessModalVisivle(true);
  }, [
    abExperiment?.abExpName,
    abExperiment?.abExpVariant,
    abExperiment?.abPlatform,
    refetchProfiles,
    route.params.source,
    selectedBasePlan,
    sendEvents,
    stopLoading,
  ]);

  const onPressSuccessModalActionButton = () => {
    setSuccessModalVisivle(false);
    setTimeout(() => {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }, 200);
  };

  // const offerExpiresAt = useMemo(() => {
  //   return purchaseProducts?.offerExpiresAt;
  // }, [purchaseProducts]);

  // const offerEndTime = useMemo(() => {
  //   return new Date(offerExpiresAt ?? '')?.getTime() || 0;
  // }, [offerExpiresAt]);

  useEffect(() => {
    if (
      selectedBasePlan === undefined &&
      purchaseProducts?.productDetails?.length
    ) {
      setSelectedBasePlan(purchaseProducts.productDetails[0]);
    }
  }, [purchaseProducts?.productDetails, selectedBasePlan]);
  const errorCallbackTimeout = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const onErrorWithDebounce = useCallback(
    (error: string, pending: boolean, errorCode: string) => {
      if (error) {
        isPaymentInPending.current = pending;
        if (errorCallbackTimeout.current) {
          clearTimeout(errorCallbackTimeout.current);
        }
        errorCallbackTimeout.current = setTimeout(() => {
          onError(error, pending, errorCode);
        }, 1000);
      }
    },
    [onError]
  );
  const { initiatePurchase, initiateSubscription } = usePurchaseHandler(
    {
      baseplanId: selectedBasePlan?.basePlanIdentifier ?? '',
      skuId: selectedBasePlan?.productSkuId ?? '',
      skuType: selectedBasePlan?.type ?? '',
    },
    selectedBasePlan?.isOffer ? 'offer' : 'normal',
    onSuccess,
    onErrorWithDebounce,
    route.params.source
  );

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);
  const isDataTransformed = useRef(false);
  const [selectedPlans, setSelectedPlans] = useState<SelectedPlan[]>([]);
  useEffect(() => {}, [selectedPlans]);
  useEffect(() => {
    if (purchaseProducts) {
      const { selectedPlanIds } = getSelectedPlanIdsForFlow([
        purchaseProducts.productDetails,
      ]);
      if (!isDataTransformed.current) {
        setSelectedPlans(selectedPlanIds);
        isDataTransformed.current = true;
      }
    }
  }, [purchaseProducts]);

  const itemsFetchRef = useRef(false);
  useEffect(() => {
    if (purchaseProducts && !itemsFetchRef.current) {
      const uniqueSkus = getUniqueSkusForFlow([purchaseProducts]);
      fetchProducts({ skus: uniqueSkus.consumable });
      itemsFetchRef.current = true;
    }
  }, [purchaseProducts]);

  const onPressBuyButton = async () => {
    // callBuyButtonEvent();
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

  const baseplans = useMemo(() => {
    return purchaseProducts?.productDetails ?? [];
  }, [purchaseProducts?.productDetails]);

  useEffect(() => {
    if (selectedBasePlan === undefined && baseplans.length > 0) {
      setSelectedBasePlan(baseplans[0]);
    }
  }, [baseplans, selectedBasePlan]);

  const buttonLabel = useMemo(() => {
    return `Get ${
      selectedBasePlan?.labelCount === 'inf' ? '' : selectedBasePlan?.labelCount
    } ${selectedBasePlan?.label} Travel pass for ₹${selectedBasePlan?.price}`;
  }, [selectedBasePlan]);

  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
    paddingBottom: dimensions[3],
  };

  const hasAnyInfoContent = useMemo(() => {
    return baseplans?.some((item) => !!item?.lastPurchasedText) ?? false;
  }, [baseplans]);

  const renderedPlans = purchaseProducts?.productDetails?.map((item) => {
    const isItemSelected =
      selectedBasePlan?.basePlanIdentifier === item.basePlanIdentifier;
    return (
      <View key={item.basePlanIdentifier}>
        <PriceCard
          flow="pricing"
          forceShowInfoWrapper={hasAnyInfoContent}
          groupType={item.groupType}
          isSelected={isItemSelected}
          plan={item}
          type={item.type}
          // isOfferActive={
          //   item.groupType === 'SUBSCRIPTION' ? isOfferActive : undefined
          // }
          setButtonLabel={(plan, label) => {
            setSelectedBasePlan(plan);
            logPurchaseScreenEvents(
              'Option Selected',
              {
                option: label,
              },
              undefined,
              plan
            );
          }}
        />
        <Show when={item.discountPercentage > 0}>
          <View style={styles.saveWrapper}>
            <SaveChip percentage={item.discountPercentage} />
          </View>
        </Show>
      </View>
    );
  });

  const selectedplanHeaderImage = selectedBasePlan?.itemDescUrl ?? '';
  const currentPlan: SelectedPlan | undefined = useMemo(() => {
    if (!selectedBasePlan) return undefined;
    return {
      id: selectedBasePlan.basePlanIdentifier,
      isDisabled: selectedBasePlan.isDisabled ?? false,
      label: selectedBasePlan.label ?? '',
      price: selectedBasePlan.price,
      productDetails: selectedBasePlan,
      validityType: selectedBasePlan.validityType ?? '',
    };
  }, [selectedBasePlan]);

  return (
    <ScreenFrame
      colors={[colors.common.white, colors.common.white]}
      screenName="Travel Pass screen"
    >
      <View style={styles.wrapper}>
        <LinearGradient
          colors={headerGradient}
          style={[styles.pricingItemHeader, wrapperStyles]}
        >
          <FastImage
            resizeMode="contain"
            style={styles.premiumImage}
            source={{
              uri: selectedplanHeaderImage,
              cache: 'immutable',
            }}
          />
        </LinearGradient>
        <View>
          <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
            <View style={styles.innerWrapper}>
              <View style={{ paddingHorizontal: 20 }}>
                <StyledText variant="h4">
                  {purchaseProducts?.templateDetails?.otherMeta
                    ?.itemSelectorText ?? ''}
                </StyledText>
              </View>
              <ScrollView
                bounces
                horizontal
                contentContainerStyle={styles.pricingWrapper}
                showsHorizontalScrollIndicator={false}
              >
                <View style={styles.plansWrapper}>{renderedPlans}</View>
              </ScrollView>
            </View>
          </ScrollView>
        </View>
        <View style={[styles.header, wrapperStyles]}>
          <View style={styles.titleView}>
            <TopNavIconButton
              hitSlop={{
                top: dimensions[2],
                bottom: dimensions[2],
                left: dimensions[2],
                right: dimensions[2],
              }}
              icon={
                <CrossIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[6]}
                  strokeWidth={1.2}
                />
              }
              onPress={navigateToPrevScreen}
            />
            <OutlinedText variant="h2-pro">Travel pass</OutlinedText>
            <View style={{ height: 36, aspectRatio: 1 }} />
          </View>
        </View>
      </View>
      {
        <View style={styles.buttonWrapper}>
          <PrimaryButton
            isDisabled={loading || selectedBasePlan?.isDisabled}
            isLoading={loading}
            label={buttonLabel ?? ''}
            icon={
              selectedBasePlan ? (
                selectedBasePlan?.availableOn === 'FREE_PREMIUM' ? (
                  <ShareIcon color={colors.common.white} strokeWidth={3} />
                ) : null
              ) : null
            }
            onPress={onPressBuyButton}
          />
          <View style={{ gap: 2 }}>
            <View>
              {selectedBasePlan && Platform.OS === 'android' ? (
                <Pressable onPress={openTermsOfUseModal}>
                  <StyledText style={styles.termsText} variant="c1-m">
                    Terms of use
                  </StyledText>
                </Pressable>
              ) : null}
            </View>
          </View>
        </View>
      }
      {/* pending modal */}
      <PaymentPendingModal
        isModalVisible={pendingModalVisivle}
        onClose={() => {
          logPurchaseScreenEvents('Pending, okay button', {
            groupType: selectedBasePlan?.groupType ?? '',
          });
          setPendingModalVisivle(false);
        }}
      />

      {/* error modal */}
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={errorModalVisivle}
      >
        <PaymentFailedModal
          groupType={selectedBasePlan?.groupType ?? 'SUBSCRIPTION'}
          onClose={() => {
            setErrorModalVisivle(false);
          }}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={successModalVisivle}
      >
        <PaymentSuccessWithInfoModal
          groupType={selectedBasePlan?.groupType ?? ''}
          expiryMessage={formatExpiryDate(
            availableItems?.itemsExpireAt?.travelPass ?? 0
          )}
          title={`You bought Travel pass for ${
            selectedBasePlan?.labelCount === 'inf'
              ? ''
              : selectedBasePlan?.labelCount
          } ${selectedBasePlan?.label} `}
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
      <Modal transparent animationType="fade" visible={showPauseModal}>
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

      {selectedBasePlan && currentPlan ? (
        <Modal statusBarTranslucent transparent visible={termsOfUseVisible}>
          <TermsOfUseModal
            buttonLabel={buttonLabel}
            currentPlan={currentPlan}
            onClose={closeTermsOfUseModal}
          />
        </Modal>
      ) : null}
    </ScreenFrame>
  );
};

export default TravelPassScreen;
