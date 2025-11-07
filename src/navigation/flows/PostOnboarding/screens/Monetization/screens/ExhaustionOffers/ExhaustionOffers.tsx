import { AnalyticsManager, EventEnum } from '@managers';
import {
  AppState,
  AppStateStatus,
  Linking,
  Modal,
  Platform,
  View,
  ViewStyle,
} from 'react-native';
import { CrossIcon, ScreenFrame, TopNavIconButton } from '@components';
import { ErrorData, OnClickPlan, Props } from './types';
import {
  FlowScreenProductsResponse,
  ProductDetails,
  PurchaseDropOffPayload,
  SaveOfferInteractionPayload,
} from '@api/v1/products/types';
import {
  LoaderModal,
  PaymentErrorModal,
  PaymentPendingModal,
  PaymentSuccessModal,
} from '../Pricing/components';
import { colors, dimensions, gradients } from '@foundation';
import {
  generatePlanLabelInfoForFlow,
  getMetricsFromLabel,
  getUniqueSkusForFlow,
} from '../../utils';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useFetchSingleFlowProducts,
  useOfferLimitMutation,
  usePurchaseDropOffMutation,
  useSaveOfferInteractionMutation,
} from '@hooks';
import { useOfferUtils, usePurchaseHandler } from '../../hooks';

import AnimatedLottieView from 'lottie-react-native';
import { OfferCard } from './components';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { debounce } from '@utils';
import { getProducts } from 'react-native-iap';
import styles from './styles';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const flowNameMap = {
  SUPERLIKE: ProductFlow.ExhaustionFlowSupervibe,
  COMPLIMENT: ProductFlow.ExhaustionFlowCompliment,
};

const ExhaustionOffers = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const { data: products } = useFetchSingleFlowProducts({
    flowName: flowNameMap[route.params.groupType],
  });
  const { offerSignatures } = useOfferUtils({
    flowName: flowNameMap[route.params.groupType],
  });

  const isIosSubscriptionOffersEnabled = useMemo(() => {
    if (Platform.OS === 'android') return true;
    return products?.data.isIosSubscriptionOffersEnabled ?? false;
  }, [products?.data.isIosSubscriptionOffersEnabled]);

  const purchaseProducts: FlowScreenProductsResponse | null = useMemo(() => {
    const flow = flowNameMap[route.params.groupType];
    const flowDetails = products?.data?.flowDetails?.[flow] ?? [];
    return flowDetails[0] ?? null;
  }, [products, route.params.groupType]);

  const purchasedRef = useRef(false);
  const [selectedBasePlan, setSelectedBasePlan] = useState<ProductDetails>();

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
        eventType: EventEnum.PurchaseOfferScreen,
        eventName,
        properties: properties
          ? {
              source: route.params.source,
              price: selectedBasePlan?.price ?? 0,
              ...properties,
            }
          : {
              source: route.params.source,
              price: selectedBasePlan?.price ?? 0,
            },
      });
    },
    [route.params.source, selectedBasePlan?.price]
  );

  const wrapperStyles: ViewStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      logPurchaseScreenEvents('Back button', {
        group_type: route.params.groupType,
      });
      navigation.goBack();
    }
  }, [logPurchaseScreenEvents, navigation, route.params.groupType]);

  // Reference to the success animation
  const successLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the error animation
  const errorLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the pending animation
  const pendingLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the loader animation
  const loaderLottieRef = useRef<AnimatedLottieView>(null);

  const [selectedDiscount, setSelectedDiscount] = useState(15);
  const [hasInitiatedPurchase, setHasInitiatedPurchase] = useState(false);

  const [buttonLabel, setButtonLabel] = useState('');
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);

  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);

  const [errorData, setErrorData] = useState<ErrorData>({
    message: '',
    code: '',
    isModalVisible: false,
  });
  const [successPurchaseLabel, setSuccessPurchaseLabel] = useState('');

  const [successModalVisivle, setSuccessModalVisivle] = useState(false);
  const openSuccessModal = useCallback(() => setSuccessModalVisivle(true), []);
  const closeSuccessModal = useCallback(
    () => setSuccessModalVisivle(false),
    []
  );

  const { mutateAsync: saveOfferInteraction } = useSaveOfferInteractionMutation(
    {}
  );
  const { mutateAsync: markOfferAsReadMutation } = useOfferLimitMutation({});

  const onSaveInteraction = useCallback(
    (
      purchase_status: SaveOfferInteractionPayload['payload']['purchase_status'],
      action: SaveOfferInteractionPayload['payload']['action']
    ) => {
      if (route.params.flow === 'PREMIUM_NUDGE') {
        markOfferAsReadMutation({
          offer_group_name: 'PREMIUM_OFFERS',
          matchId: 0,
        });
        return;
      }
      saveOfferInteraction({
        payload: {
          action,
          flow: route.params.flow,
          offer_group_type: route.params.groupType,
          purchase_status,
          product_details: {
            base_plan_identifier: selectedBasePlan?.basePlanIdentifier ?? '',
            product_sku_id: selectedBasePlan?.productSkuId ?? '',
            product_type:
              route.params.groupType === 'SUBSCRIPTION'
                ? 'SUBSCRIPTION'
                : 'CONSUMABLE',
          },
        },
      });
    },
    [
      markOfferAsReadMutation,
      route.params.flow,
      route.params.groupType,
      saveOfferInteraction,
      selectedBasePlan?.basePlanIdentifier,
      selectedBasePlan?.productSkuId,
    ]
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
        const otherUserId = route.params.otherUserId;
        const dropOffPayload: PurchaseDropOffPayload = {
          drop_off_type,
          flow_name: flowNameMap[route.params.groupType],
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
      route.params.groupType,
      route.params.otherUserId,
      route.params.source,
      selectedBasePlan,
      totalBackgroundTime,
    ]
  );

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
          groupType: route.params.groupType,
          reason: error ?? '',
          errorCode,
        });
        purchasedRef.current = true;
        onSaveInteraction('PENDING', 'PURCHASE_INITIATED');
        return;
      }

      setErrorData((prev) => ({ ...prev, message: error, code: errorCode }));
      logErrorEvents('Appeared', {
        groupType: route.params.groupType,
        reason: error ?? '',
        errorCode,
      });

      if (errorCode !== 'E_USER_CANCELLED') {
        setErrorData((prev) => ({ ...prev, isModalVisible: true }));
        purchasedRef.current = true;
        onSaveInteraction('ERROR', 'PURCHASE_INITIATED');
      } else {
        setErrorData({ code: '', message: '', isModalVisible: false });
      }
    },
    [
      debouncedDropOff,
      logErrorEvents,
      onSaveInteraction,
      route.params.groupType,
      stopLoading,
    ]
  );

  const onSuccess = useCallback(async () => {
    purchasedRef.current = true;
    onSaveInteraction('SUCCESS', 'PURCHASE_INITIATED');
    stopLoading();
    openSuccessModal();
  }, [onSaveInteraction, openSuccessModal, stopLoading]);

  const onSuccessAnimationFinish = () => {
    closeSuccessModal();
    setTimeout(() => {
      setIsInvoiceModalVisible(true);
    }, 200);
  };

  const onInvoiceModalDismiss = () => {
    setTimeout(() => {
      navigateToPrevScreen();
    }, 200);
  };

  useEffect(() => {
    if (purchaseProducts) {
      const uniqueSkus = getUniqueSkusForFlow([purchaseProducts]);
      getProducts({ skus: uniqueSkus.consumable });
      AnalyticsManager.logEvent({
        eventType: EventEnum.PurchaseOfferScreen,
        eventName: 'Appeared',
        properties: {
          group_type: route.params.groupType,
          source: route.params.source,
        },
      });
    }
  }, [purchaseProducts, route.params.groupType, route.params.source]);

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', () => {
      if (!purchasedRef.current) {
        callPurchaseDropOffAPI({ fromClose: true });
        onSaveInteraction('NA', 'DISMISSED');
      }
    });
    const appListener = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'background') {
        // fetchResults('User sent app to background');
        onSaveInteraction('NA', 'DISMISSED');
      }
    });
    return () => {
      listener();
      appListener.remove();
    };
  }, [
    callPurchaseDropOffAPI,
    navigation,
    onSaveInteraction,
    route.params,
    saveOfferInteraction,
  ]);

  const selectedSku: ProductDetails | undefined = useMemo(() => {
    const findSku = (data?: ProductDetails[]) =>
      data?.find(
        (item) => item?.productSkuId === selectedBasePlan?.productSkuId
      );
    return findSku(purchaseProducts?.productDetails ?? []);
  }, [purchaseProducts?.productDetails, selectedBasePlan?.productSkuId]);

  const { initiatePurchase, initiateSubscription } = usePurchaseHandler(
    {
      baseplanId: selectedBasePlan?.basePlanIdentifier ?? '',
      skuId: selectedBasePlan?.productSkuId ?? '',
      skuType: selectedSku?.type ?? 'CONSUMABLE',
    },
    'offer',
    onSuccess,
    onError,
    route.params.source
  );

  const baseplans = useMemo(() => {
    return purchaseProducts?.productDetails ?? [];
  }, [purchaseProducts?.productDetails]);
  // const baseplans = useMemo(() => {
  //   return route.params.flow === 'PREMIUM_NUDGE'
  //     ? subscriptionBaseplans
  //     : consumableBaseplans;
  // }, [subscriptionBaseplans, consumableBaseplans, route.params.flow]);

  const handlePopularBasePlan = useCallback(
    (baseplan: ProductDetails) => {
      if (baseplan.isPopular) {
        // temporary for valentine's day
        setSelectedBasePlan(baseplan);
        setSelectedDiscount(baseplan.discountPercentage ?? 0);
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

  const onClickPlan: OnClickPlan = useCallback(
    (plan, label) => {
      const { validityCount, validityType } = getMetricsFromLabel(label);
      setSelectedBasePlan(plan);
      setButtonLabel(label);
      setSelectedDiscount(plan.discountPercentage ?? 0);
      logPurchaseScreenEvents('Option Selected', {
        validityCount,
        validityType,
        groupType: route.params.groupType,
        product_sku_id: plan?.productSkuId,
        base_pkan_identifier: plan?.basePlanIdentifier,
        price: plan?.price ?? 0,
      });
    },
    [logPurchaseScreenEvents, route.params.groupType]
  );

  const onPressPurchase = useCallback(async () => {
    const { validityCount, validityType } = getMetricsFromLabel(buttonLabel);
    setSuccessPurchaseLabel(`You bought ${buttonLabel.slice(4)}`);
    setHasInitiatedPurchase(true);

    const productSkuId = selectedBasePlan?.productSkuId ?? '';
    const basePlanIdentifier = selectedBasePlan?.basePlanIdentifier ?? '';

    logPurchaseScreenEvents('Buy Button', {
      groupType: route.params.groupType,
      validityCount,
      validityType,
      product_sku_id: productSkuId,
      base_pkan_identifier: basePlanIdentifier,
    });
    if (route.params.groupType === 'SUBSCRIPTION') {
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
  }, [
    buttonLabel,
    selectedBasePlan?.offerIdentifier,
    selectedBasePlan?.productSkuId,
    selectedBasePlan?.basePlanIdentifier,
    selectedBasePlan?.isOffer,
    selectedBasePlan?.offerCode,
    selectedBasePlan?.offerType,
    logPurchaseScreenEvents,
    route.params.groupType,
    startLoading,
    isIosSubscriptionOffersEnabled,
    offerSignatures,
    initiateSubscription,
    initiatePurchase,
  ]);

  useEffect(() => {
    handleInitialSelection();
  }, [handleInitialSelection]);

  return (
    <ScreenFrame colors={gradients.tidalGradient}>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={
              <CrossIcon color={colors.primary.yaleBlue} size={dimensions[5]} />
            }
            onPress={navigateToPrevScreen}
          />
        </View>
        <View style={styles.innerWrapper}>
          <OfferCard
            buttonLabel={buttonLabel}
            groupType={route.params.groupType}
            selectedDiscount={selectedDiscount}
            selectedPlan={selectedBasePlan}
            title={purchaseProducts?.templateDetails?.headerText ?? ''}
            baseplans={
              baseplans
              // route.params.flow === 'PREMIUM_NUDGE'
              //   ? subscriptionBaseplans
              //   : consumableBaseplans
            }
            footerHighlightedWords={
              purchaseProducts?.templateDetails?.otherMeta?.footerMeta
                ?.highlightedWords ?? []
            }
            footerText={
              purchaseProducts?.templateDetails?.otherMeta?.footerMeta?.text ??
              ''
            }
            gifUri={
              purchaseProducts?.templateDetails?.otherMeta?.headerUrl ?? ''
            }
            subtitle={
              purchaseProducts?.templateDetails?.otherMeta?.itemSelectorText ??
              ''
            }
            onClickPlan={onClickPlan}
            onClickPurchase={onPressPurchase}
          />
        </View>
      </View>

      {/* pending modal */}
      <PaymentPendingModal
        ref={pendingLottieRef}
        isModalVisible={pendingModalVisivle}
        onShow={() => pendingLottieRef.current?.play()}
        onClose={() => {
          logErrorEvents('Pending, okay button', {
            groupType: route.params.groupType,
          });
          setPendingModalVisivle(false);
          setErrorData((prev) => ({ ...prev, message: '' }));
        }}
      />

      {/* error modal */}
      <PaymentErrorModal
        ref={errorLottieRef}
        errorMessage={errorData.message}
        isModalVisible={errorData.isModalVisible ? hasInitiatedPurchase : false}
        label="Retry"
        onShow={() => errorLottieRef.current?.play()}
        onClose={() => {
          logErrorEvents('Retry Button', {
            groupType: route.params.groupType,
            reason: errorData.message,
            errorCode: errorData.code,
          });
          setErrorData({
            code: '',
            isModalVisible: false,
            message: '',
          });
        }}
      />

      {/* success modal */}
      <Modal
        transparent
        animationType="fade"
        visible={successModalVisivle ? hasInitiatedPurchase : false}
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
      <Modal transparent animationType="fade" visible={isInvoiceModalVisible}>
        <PaymentInvoiceModal
          title={successPurchaseLabel}
          type={route.params.groupType}
          onClose={() => {
            setIsInvoiceModalVisible(false);
            onInvoiceModalDismiss();
          }}
        />
      </Modal>
    </ScreenFrame>
  );
};

export default ExhaustionOffers;
