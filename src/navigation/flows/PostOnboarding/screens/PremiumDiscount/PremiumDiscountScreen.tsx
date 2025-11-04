import { AnalyticsManager, EventEnum } from '@managers';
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
import {
  Chip,
  Divider,
  HighlightedText,
  OutlinedText,
  PrimaryButton,
  StyledText,
} from '@components';
import {
  FlowScreenProductsResponse,
  ProductDetails,
  PurchaseDropOffPayload,
} from '@api/v1/products/types';
import {
  PaymentErrorModal,
  PaymentPendingModal,
  PaymentSuccessModal,
} from '../Monetization/screens/Pricing/components';
import { colors, dimensions } from '@foundation';
import {
  generatePlanLabelInfoForFlow,
  getMetricsFromLabel,
  getUniqueSkusForFlow,
} from '../Monetization/utils';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useFetchSingleFlowProducts,
  useOfferLimitMutation,
  usePurchaseDropOffMutation,
} from '@hooks';
import { useOfferUtils, usePurchaseHandler } from '../Monetization/hooks';

import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';
import { LoaderModal } from '../Home/components';
import { PlanSection } from './components';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { Props } from './types';
import { debounce } from '@utils';
import { getProducts } from 'react-native-iap';
import styles from './styles';
import { useFocusEffect } from '@react-navigation/native';

const PremiumDiscountScreen = ({ navigation, route }: Props) => {
  const { data: products } = useFetchSingleFlowProducts({
    flowName: ProductFlow.PurchaseDropOffFlow,
  });
  const { offerSignatures } = useOfferUtils({
    flowName: ProductFlow.PurchaseDropOffFlow,
  });

  const isIosSubscriptionOffersEnabled = useMemo(() => {
    if (Platform.OS === 'android') return true;
    return products?.data.isIosSubscriptionOffersEnabled ?? false;
  }, [products?.data.isIosSubscriptionOffersEnabled]);

  const purchaseProducts: FlowScreenProductsResponse | null = useMemo(() => {
    const flowDetails =
      products?.data?.flowDetails?.[ProductFlow.PurchaseDropOffFlow] ?? [];
    return flowDetails[0] ?? null;
  }, [products]);

  const { mutateAsync: markOfferAsReadMutation } = useOfferLimitMutation({});

  const firstTimeRef = useRef(true);

  // Reference to the success animation
  const successLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the error animation
  const errorLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the pending animation
  const pendingLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the loader animation
  const loaderLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to check if the user has purchased
  const purchasedRef = useRef(false);

  const [selectedBasePlan, setSelectedBasePlan] = useState<ProductDetails>();
  const [buttonLabel, setButtonLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);

  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
  const [errorModalVisivle, setErrorModalVisivle] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [errorCode, setErrorCode] = useState<string>();

  const [successModalVisivle, setSuccessModalVisivle] = useState(false);
  const openSuccessModal = useCallback(() => setSuccessModalVisivle(true), []);
  const closeSuccessModal = useCallback(
    () => setSuccessModalVisivle(false),
    []
  );

  const baseplans = useMemo(() => {
    return purchaseProducts?.productDetails ?? [];
  }, [purchaseProducts?.productDetails]);

  const handlePopularBasePlan = useCallback(
    (baseplan: ProductDetails) => {
      if (baseplan.isPopular) {
        setSelectedBasePlan(baseplan);
        const { label } = generatePlanLabelInfoForFlow(
          baseplan,
          route.params.groupType !== 'SUBSCRIPTION',
          route.params.groupType
        );
        setButtonLabel(label);
      }
    },
    [route.params.groupType]
  );

  const handleInitialSelection = useCallback(() => {
    if (baseplans.length > 0) {
      baseplans.forEach((plan) => {
        handlePopularBasePlan(plan);
      });
    }
  }, [baseplans, handlePopularBasePlan]);

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      if (route.params.onSuccess) {
        route.params.onSuccess(
          'SUBSCRIPTION',
          `You bought ${buttonLabel.slice(4)}`,
          purchasedRef.current
        );
      }
      navigation.goBack();
    }
  }, [buttonLabel, navigation, route.params]);

  const markOfferLimit = useCallback(async () => {
    if (route.params.matchId > 0) {
      await markOfferAsReadMutation({
        offer_group_name: 'PREMIUM_OFFERS',
        matchId: route.params.matchId,
      });
    }
  }, [markOfferAsReadMutation, route.params.matchId]);

  const logErrorEvents = useCallback(
    (eventName: string, properties?: Record<string, string>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PurchaseOfferFailedPopup,
        eventName,
        properties: properties
          ? {
              ...properties,
              source: route.params.source,
              price: selectedBasePlan?.price ?? 0,
            }
          : {
              source: route.params.source,
              price: selectedBasePlan?.price ?? 0,
            },
      });
    },
    [route.params.source, selectedBasePlan?.price]
  );

  const logPurchaseScreenEvents = useCallback(
    (eventName: string, properties?: Record<string, string | number>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PremiumOfferScreen,
        eventName,
        properties: properties
          ? {
              source: route.params.source,
              price: selectedBasePlan?.price ?? 0,
              ...properties,
            }
          : {
              price: selectedBasePlan?.price ?? 0,
              source: route.params.source,
            },
      });
    },
    [route.params.source, selectedBasePlan?.price]
  );

  const onClickPlan = useCallback(
    (plan: ProductDetails, label: string) => {
      const { validityCount, validityType } = getMetricsFromLabel(label);
      setSelectedBasePlan(plan);
      setButtonLabel(label);
      logPurchaseScreenEvents('Option Selected', {
        validityCount,
        validityType,
        groupType: 'SUBSCRIPTION',
        product_sku_id: plan.productSkuId,
        base_pkan_identifier: plan.basePlanIdentifier,
        price: plan?.price ?? 0,
      });
    },
    [logPurchaseScreenEvents]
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
        const otherUserId = route.params.matchId;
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
      markPurchaseDropoff,
      purchaseProducts?.screenName,
      route.params.matchId,
      route.params.source,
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
        logErrorEvents('Payment pending', {
          groupType: 'SUBSCRIPTION',
          reason: error ?? '',
          errorCode,
        });
        purchasedRef.current = true;
        return;
      }

      setErrorMessage(error);
      setErrorCode(errorCode);
      logErrorEvents('Appeared', {
        groupType: 'SUBSCRIPTION',
        reason: error ?? '',
        errorCode,
      });

      if (errorCode !== 'E_USER_CANCELLED') {
        setErrorModalVisivle(true);
        purchasedRef.current = true;
      } else {
        setErrorModalVisivle(false);
        setErrorMessage(undefined);
        setErrorCode(undefined);
      }
    },
    [debouncedDropOff, logErrorEvents, stopLoading]
  );
  const onSuccessAnimationFinish = () => {
    closeSuccessModal();
    navigateToPrevScreen();
  };

  const onSuccess = useCallback(async () => {
    purchasedRef.current = true;

    stopLoading();
    openSuccessModal();
  }, [openSuccessModal, stopLoading]);

  useEffect(() => {
    if (purchaseProducts) {
      const uniqueSkus = getUniqueSkusForFlow([purchaseProducts]);
      getProducts({ skus: uniqueSkus.consumable });
    }
  }, [purchaseProducts]);

  const { initiatePurchase, initiateSubscription } = usePurchaseHandler(
    {
      baseplanId: selectedBasePlan?.basePlanIdentifier ?? '',
      skuId: selectedBasePlan?.productSkuId ?? '',
      skuType: selectedBasePlan?.type ?? '',
    },
    'premium-discount',
    onSuccess,
    onError,
    route.params.source
  );
  const onPressPurchase = useCallback(() => {
    const { validityCount, validityType } = getMetricsFromLabel(buttonLabel);

    const productSkuId = selectedBasePlan?.productSkuId ?? '';
    const basePlanIdentifier = selectedBasePlan?.basePlanIdentifier ?? '';
    const offerIdentifier = selectedBasePlan?.offerIdentifier;

    logPurchaseScreenEvents('Buy Button', {
      groupType: selectedBasePlan?.groupType ?? '',
      validityCount,
      validityType,
      product_sku_id: productSkuId,
      base_pkan_identifier: basePlanIdentifier,
    });
    if (selectedBasePlan?.type === 'SUBSCRIPTION') {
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
  }, [
    buttonLabel,
    selectedBasePlan?.groupType,
    selectedBasePlan?.offerCode,
    selectedBasePlan?.type,
    selectedBasePlan?.productSkuId,
    selectedBasePlan?.basePlanIdentifier,
    selectedBasePlan?.offerIdentifier,
    selectedBasePlan?.isOffer,
    selectedBasePlan?.offerType,
    logPurchaseScreenEvents,
    startLoading,
    initiatePurchase,
    offerSignatures,
    isIosSubscriptionOffersEnabled,
    initiateSubscription,
  ]);

  useEffect(() => {
    if (firstTimeRef.current) {
      markOfferLimit();
      AnalyticsManager.logEvent({
        eventType: EventEnum.PremiumOfferScreen,
        eventName: 'Screen Opened',
        properties: {
          source: route.params.source,
        },
      });
      firstTimeRef.current = false;
    }
  }, [markOfferLimit, route.params.source]);

  useEffect(() => {
    handleInitialSelection();
  }, [handleInitialSelection]);

  const mappedGroupType =
    route.params.groupType === 'SUPERLIKE' ? 'SUPERVIBE' : 'COMPLIMENT';
  const LABELS: Record<string, string> = {
    COMPLIMENT: 'Compliment',
    SUPERLIKE: 'Supervibe',
    SUPERVIBE: 'Supervibe',
  };
  const getLabel = (groupType: string) => LABELS[groupType] ?? groupType;
  const screenTypeInfo = selectedBasePlan?.items.find(
    (item) => item.name === mappedGroupType
  );
  const label = getLabel(route.params.groupType);
  const count =
    screenTypeInfo?.itemLimit != null
      ? `${screenTypeInfo.itemLimit} ${label}${
          screenTypeInfo.itemLimit > 1 ? 's' : ''
        }`
      : '';
  const title = `Premium users get up to ${count} per week`;

  return (
    <Pressable style={styles.wrapper} onPress={navigateToPrevScreen}>
      <Pressable style={styles.innerWrapper}>
        <View style={styles.topWrapper}>
          <OutlinedText style={styles.title}>
            {purchaseProducts?.templateDetails?.headerText ??
              'Schmooze Premium'}
          </OutlinedText>
          <View style={styles.imageWrapper}>
            <View style={styles.offDetails}>
              <FastImage
                source={require('@images/common/percent-off.webp')}
                style={styles.offImage}
              />
              <FastImage
                resizeMode="contain"
                source={require('@images/user-profile/PremiumCrown.webp')}
                style={styles.crownIcon}
              />
              <StyledText variant="h2">
                {selectedBasePlan?.discountText ?? ''}
              </StyledText>
            </View>
            <View style={styles.chip}>
              <Chip
                colorScheme="blue"
                isSelected={false}
                label="Discount for you"
                size="sm"
              />
            </View>
          </View>
          <HighlightedText
            exactMatch
            color={colors.primary.blueShadesBlue_4}
            colorVariant="h4"
            coloredWords={[count]}
            style={styles.text}
            text={title}
            variant="h4"
          />
        </View>
        <Divider color={colors.divider.dividerWhiteDiv} />
        <View style={styles.bottomWrapper}>
          <View style={styles.priceWrapper}>
            <StyledText style={styles.priceTitle}>
              {purchaseProducts?.templateDetails?.otherMeta?.itemSelectorText ??
                'Select subscription'}
            </StyledText>
            <PlanSection
              baseplans={baseplans}
              selectedPlan={selectedBasePlan}
              onClickPlan={onClickPlan}
            />
          </View>
          <PlanChip
            highlightedWords={
              purchaseProducts?.templateDetails?.otherMeta?.footerMeta
                ?.highlightedWords ?? []
            }
            text={
              purchaseProducts?.templateDetails?.otherMeta?.footerMeta?.text ??
              ''
            }
          />
          <View style={{ marginHorizontal: dimensions[5] }}>
            <PrimaryButton
              isDisabled={loading || selectedBasePlan?.isDisabled}
              isLoading={loading}
              label={buttonLabel}
              onPress={onPressPurchase}
            />
          </View>
        </View>
      </Pressable>

      {/* pending modal */}
      <PaymentPendingModal
        ref={pendingLottieRef}
        isModalVisible={pendingModalVisivle}
        onShow={() => pendingLottieRef.current?.play()}
        onClose={() => {
          logErrorEvents('Pending, okay button', {
            groupType: 'SUBSCRIPTION',
          });
          setPendingModalVisivle(false);
          setErrorMessage(undefined);
        }}
      />

      {/* error modal */}
      <PaymentErrorModal
        ref={errorLottieRef}
        errorMessage={errorMessage as string}
        isModalVisible={errorModalVisivle}
        label="Retry"
        onShow={() => errorLottieRef.current?.play()}
        onClose={() => {
          logErrorEvents('Retry Button', {
            groupType: 'SUBSCRIPTION',
            reason: errorMessage as string,
            errorCode: errorCode ?? '',
          });
          setErrorModalVisivle(false);
          setErrorMessage(undefined);
        }}
      />

      {/* success modal */}
      <Modal
        transparent
        animationType="fade"
        visible={successModalVisivle}
        onShow={() => successLottieRef.current?.play()}
      >
        <PaymentSuccessModal
          ref={successLottieRef}
          onAnimationFinish={onSuccessAnimationFinish}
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
    </Pressable>
  );
};

export default PremiumDiscountScreen;

const PlanChip = ({
  text,
  highlightedWords,
}: {
  text: string;
  highlightedWords: string[];
}) => {
  return (
    <View style={styles.infoWrapper}>
      <View style={styles.bulbWrapper}>
        <FastImage
          source={require('@images/schmoozed-you-matches-screen/bulb-with-sparkles.webp')}
          style={styles.bulb}
        />
      </View>
      <HighlightedText
        exactMatch
        color={colors.primary.blueShadesBlue_4}
        colorVariant="b2-m"
        coloredWords={highlightedWords}
        style={{ flex: 1 }}
        text={text}
        variant="b2-m"
      />
    </View>
  );
};
