import AnimatedLottieView from 'lottie-react-native';
import {
  CrossIcon,
  OutlinedText,
  PrimaryButton,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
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
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Props, SelectedPlan } from './types';
import { useFetchSingleFlowProducts, usePurchaseDropOffMutation } from '@hooks';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { AnalyticsManager, EventEnum } from '@managers';
import { PurchasableGroupTypes } from '@types';
import { ProductDetails, PurchaseDropOffPayload } from '@api/v1/products/types';
import { useOfferUtils, usePurchaseHandler } from '../../hooks';
import {
  getMetricsFromLabel,
  getSelectedPlanIdsForFlow,
  getUniqueSkusForFlow,
} from '../../utils';
import { convertBase100ToHex, debounce, QueryKeyGenerator } from '@utils';
import { useFocusEffect } from '@react-navigation/native';
import {
  LoaderModal,
  Pagination,
  PaymentFailedModal,
  PaymentPendingModal,
  PaymentSuccessModal,
  TermsOfUseModal,
} from '../Pricing/components';
import { getProducts } from 'react-native-iap';
import { useSendAdEvents } from '../Pricing/hooks';
import { PricingItem } from './components';
import { useQueryClient } from '@providers';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';

const AIPlansScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const itemsFetchRef = useRef(false);

  const { data: products } = useFetchSingleFlowProducts({
    flowName: ProductFlow.AiForProfile,
  });
  const { offerSignatures } = useOfferUtils({
    flowName: ProductFlow.AiForProfile,
  });

  const [index, setIndex] = useState(0);
  const [selectedPlans, setSelectedPlans] = useState<SelectedPlan[]>([]);

  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
  const [errorModalVisivle, setErrorModalVisivle] = useState(false);
  const [hasInitiatedPurchase, setHasInitiatedPurchase] = useState(false);

  const [loading, setLoading] = useState(false);
  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);

  const [termsOfUseVisible, setTermsOfUseVisible] = useState(false);
  const openTermsOfUseModal = useCallback(() => setTermsOfUseVisible(true), []);
  const closeTermsOfUseModal = useCallback(
    () => setTermsOfUseVisible(false),
    []
  );

  const [successModalVisivle, setSuccessModalVisivle] = useState(false);
  const openSuccessModal = useCallback(() => setSuccessModalVisivle(true), []);
  const closeSuccessModal = useCallback(
    () => setSuccessModalVisivle(false),
    []
  );

  const { sendEvents } = useSendAdEvents();
  const onSuccessAnimationFinish = () => {
    closeSuccessModal();
    setTimeout(() => {
      navigateToPrevScreen();
    }, 200);
  };

  // Flag to check if data is transformed
  const isDataTransformed = useRef(false);

  // Reference to the pending animation
  const pendingLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the loader animation
  const loaderLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the carousel component
  const carouselRef = useRef<ICarouselInstance>(null);

  // Reference to the success animation
  const successLottieRef = useRef<AnimatedLottieView>(null);
  const [isCarouselSwipeable, setIsCarouselSwipeable] = useState(
    route.params.isSwipeable
  );

  useEffect(() => {
    setIsCarouselSwipeable(route.params.isSwipeable);
  }, [route.params.isSwipeable]);

  const isIosSubscriptionOffersEnabled = useMemo(() => {
    if (Platform.OS === 'android') return true;
    return products?.data.isIosSubscriptionOffersEnabled ?? false;
  }, [products?.data.isIosSubscriptionOffersEnabled]);

  const purchaseProducts = useMemo(() => {
    return products?.data?.flowDetails?.[ProductFlow.AiForProfile] ?? [];
  }, [products?.data?.flowDetails]);

  const [currentGroupType, setCurrentGroupType] =
    useState<PurchasableGroupTypes>();

  // Reference to track if user attempted to buy anything, we could have used the state isPlanChanged, but in case of payment failures, it won't be useful
  const purchaseTrackerRef = useRef(false);
  const abExperiment = useMemo(() => {
    const info =
      purchaseProducts.filter(
        (item) => item.productDetails[0].groupType === currentGroupType
      )[0] ?? null;
    return info?.abExperiment;
  }, [currentGroupType, purchaseProducts]);

  const logScreenEvents = useCallback(
    (
      eventType: EventEnum,
      eventName: string,
      properties?: Record<string, string | number>
    ) => {
      const screen = purchaseProducts[index].templateDetails?.headerText ?? '';
      const commonProps = {
        screen,
        source: route.params.source,
        screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
        screen_ab_exp_name: abExperiment?.abExpName ?? '',
        screen_ab_platform: abExperiment?.abPlatform ?? '',
      };
      AnalyticsManager.logEvent({
        eventType,
        eventName,
        properties: { ...commonProps, ...(properties ?? {}) },
      });
    },
    [
      abExperiment?.abExpName,
      abExperiment?.abExpVariant,
      abExperiment?.abPlatform,
      index,
      purchaseProducts,
      route.params.source,
    ]
  );

  const client = useQueryClient();
  const removeAiCard = useCallback(() => {
    client.setQueryData(
      QueryKeyGenerator.SwipeableMemes(),
      (oldData: SwipeableContentQueryData) => {
        if (!oldData?.list) return oldData;
        const hasAiCard = oldData.list.some(
          (item) => item.bucket === 'ai_for_profile_card'
        );
        if (!hasAiCard) return oldData;
        const filteredList = oldData.list.filter(
          (item) => item.bucket !== 'ai_for_profile_card'
        );
        return {
          ...oldData,
          list: filteredList,
        };
      }
    );
  }, [client]);

  const onSuccess = useCallback(() => {
    stopLoading();
    removeAiCard();
    const { validityCount, validityType } = getMetricsFromLabel(
      selectedPlans[index].label
    );
    purchaseTrackerRef.current = true;
    sendEvents();
    logScreenEvents(EventEnum.PaymentSuccessPopup, 'Appeared', {
      groupType: selectedPlans[index]?.productDetails?.groupType,
      validityCount,
      validityType,
      product_sku_id: selectedPlans[index]?.productDetails?.productSkuId,
      base_plan_identifier:
        selectedPlans[index]?.productDetails?.basePlanIdentifier,
      price: selectedPlans[index]?.productDetails?.price ?? 0,
    });
    openSuccessModal();
  }, [
    index,
    logScreenEvents,
    openSuccessModal,
    removeAiCard,
    selectedPlans,
    sendEvents,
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
      const { productDetails: planDetails } = selectedPlans[index];
      if (planDetails) {
        const dropOffPayload: PurchaseDropOffPayload = {
          drop_off_type,
          flow_name: ProductFlow.AiForProfile,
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
          screen_name: purchaseProducts[index]?.screenName ?? '',
          source_name: route.params.source ?? '',
          time_spent_ms,
        };
        if (!isPaymentInPending.current) {
          markPurchaseDropoff({ payload: dropOffPayload });
        }
      }
    },
    [
      markPurchaseDropoff,
      index,
      purchaseProducts,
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
          logScreenEvents(EventEnum.PaymentFailedPopup, 'Payment pending', {
            groupType: selectedPlans[index]?.productDetails?.groupType,
            reason: error ?? '',
            errorCode,
            price: selectedPlans[index]?.productDetails?.price ?? 0,
          });
          return;
        }
        logScreenEvents(EventEnum.PaymentFailedPopup, 'Appeared', {
          groupType: selectedPlans[index]?.productDetails?.groupType,
          reason: error ?? '',
          errorCode,
          price: selectedPlans[index]?.productDetails?.price ?? 0,
        });
        if (errorCode !== 'E_USER_CANCELLED') {
          setErrorModalVisivle(true);
        } else {
          purchaseTrackerRef.current = false;
          setErrorModalVisivle(false);
        }
      }
    },
    [debouncedDropOff, index, logScreenEvents, selectedPlans, stopLoading]
  );

  const { initiatePurchase, initiateSubscription } = usePurchaseHandler(
    {
      baseplanId: selectedPlans[index] ? selectedPlans[index].id : '',
      skuId: selectedPlans[index]
        ? selectedPlans[index]?.productDetails?.productSkuId
        : '',
      skuType: selectedPlans[index]
        ? selectedPlans[index]?.productDetails?.type
        : '',
    },
    selectedPlans.length > 0 && selectedPlans[index]?.productDetails?.isOffer
      ? 'offer'
      : 'normal',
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

  const onPressPurchase = useCallback(async () => {
    const { productDetails, id, label, selectedOfferId } = selectedPlans[index];
    setHasInitiatedPurchase(true);
    const { validityCount, validityType } = getMetricsFromLabel(label);
    const productSkuId = productDetails?.productSkuId ?? '';

    setCurrentGroupType(productDetails?.groupType);
    logScreenEvents(EventEnum.PurchaseOptionsScreen, 'Buy Button', {
      groupType: productDetails?.groupType,
      validityCount,
      validityType,
      product_sku_id: productSkuId,
      base_plan_identifier: id,
      price: productDetails?.price ?? 0,
    });
    if (productDetails?.type === 'SUBSCRIPTION') {
      const isOffer = productDetails.isOffer;
      if (isOffer && isIosSubscriptionOffersEnabled && Platform.OS === 'ios') {
        const offerIdentifier = productDetails.offerIdentifier;
        const offerCode = productDetails.offerCode;
        const offerType = productDetails.offerType;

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
            id,
            selectedOfferId ?? undefined,
            iosOfferDetails
          );
        }
      } else {
        startLoading();
        initiateSubscription(
          productSkuId,
          id,
          selectedOfferId ?? undefined,
          undefined
        );
      }
    } else {
      startLoading();
      initiatePurchase(productSkuId);
    }
  }, [
    index,
    initiatePurchase,
    initiateSubscription,
    isIosSubscriptionOffersEnabled,
    logScreenEvents,
    offerSignatures,
    selectedPlans,
    startLoading,
  ]);

  const buttonLabel = useMemo(() => {
    const currentPlan = selectedPlans[index];
    if (!currentPlan) return;
    if (currentPlan.isDisabled) {
      return 'Your plan is currently active';
    }
    const subLabel = currentPlan.productDetails.label;
    return `Get ${subLabel} plan for ₹${currentPlan.productDetails.price}`;
  }, [index, selectedPlans]);

  const calledOpenEven = useRef(false);
  const callOpenEvent = useCallback(
    (ind: number) => {
      const screenIndex = ind >= 0 ? ind : 0;
      if (!calledOpenEven.current && purchaseProducts.length > 0) {
        const screen =
          purchaseProducts[screenIndex].templateDetails?.headerText ?? '';
        calledOpenEven.current = true;
        logScreenEvents(EventEnum.PurchaseOptionsScreen, 'Opened', {
          screen,
        });
      }
    },
    [logScreenEvents, purchaseProducts]
  );

  // Set initial index for buying a particular item [compliment,read-receipt etc]
  const setInitialIndexRef = useRef(false);
  useEffect(() => {
    if (!setInitialIndexRef.current && purchaseProducts.length > 0) {
      const ind = purchaseProducts.findIndex((item) => {
        return item?.productDetails[0]?.groupType === route.params.groupType;
      });
      if (ind >= 0) {
        setIndex(ind);
      }
      carouselRef.current?.scrollTo({ index: ind, animated: false });
      setTimeout(() => {
        setInitialIndexRef.current = true;
      }, 150);
      callOpenEvent(ind);
    }
  }, [callOpenEvent, purchaseProducts, route.params.groupType]);

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      if (route.params.onSuccess) {
        route.params.onSuccess(
          selectedPlans[index]?.productDetails?.groupType,
          `You bought ${selectedPlans[index]?.label?.slice(4)}`,
          purchaseTrackerRef.current
        );
      }
      navigation.goBack();
    }
  }, [index, navigation, route.params, selectedPlans]);

  const onIndexChange = (i: number) => {
    if (index !== i) {
      const screen = purchaseProducts[i].templateDetails?.headerText ?? '';
      console.log(screen);
      logScreenEvents(
        EventEnum.PurchaseOptionsScreen,
        'Scroll through Options',
        {
          screen,
        }
      );
    }
  };

  useEffect(() => {
    if (purchaseProducts.length > 0) {
      const { selectedPlanIds } = getSelectedPlanIdsForFlow(
        purchaseProducts.map((flow) => flow?.productDetails)
      );
      if (!isDataTransformed.current) {
        setSelectedPlans(selectedPlanIds);
        isDataTransformed.current = true;
      }
    }
  }, [purchaseProducts]);

  const headerTitle =
    purchaseProducts[index]?.templateDetails?.headerText ?? '';

  const onSelectPlan = useCallback(
    (plan: ProductDetails, label: string, productDetails: ProductDetails) => {
      // const { validityCount, validityType } = getMetricsFromLabel(label);
      if (selectedPlans.length > 0)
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
    [index, selectedPlans.length]
  );

  const [bulletYOffset, setBulletYOffset] = useState(0);
  const setHeight = useCallback((height: number) => {
    setBulletYOffset(height);
  }, []);

  return (
    <ScreenFrame
      colors={['#C8E9FF', colors.common.white]}
      screenName="Ai Plans Screen"
    >
      <View style={styles.wrapper}>
        <View style={[styles.titleView, wrapperStyles]}>
          <Pressable style={styles.headerWrap} onPress={navigateToPrevScreen}>
            <CrossIcon
              color={colors.primary.yaleBlue}
              size={dimensions[6]}
              strokeWidth={1.2}
            />
          </Pressable>
          <OutlinedText variant="h2-pro">{headerTitle}</OutlinedText>
        </View>
        <Carousel
          ref={carouselRef}
          pagingEnabled
          data={purchaseProducts}
          defaultIndex={index}
          enabled={isCarouselSwipeable}
          vertical={false}
          width={Dimensions.get('screen').width}
          panGestureHandlerProps={{
            activeOffsetX: [-10, 10],
          }}
          renderItem={({ item, index: ind }) => (
            <PricingItem
              isScreenSelected={ind === index}
              selectedState={selectedPlans}
              setHeight={setHeight}
              skus={item?.productDetails}
              templateDetails={item.templateDetails}
              onSelectPlan={onSelectPlan}
            />
          )}
          onSnapToItem={onIndexChange}
          onProgressChange={(_, absoluteProgress: number) => {
            if (
              setInitialIndexRef.current &&
              carouselRef.current &&
              (absoluteProgress > 0.5 ||
                carouselRef.current?.getCurrentIndex() === 0)
            ) {
              setIndex(carouselRef.current.getCurrentIndex());
            }
          }}
        />
      </View>
      <Show when={isCarouselSwipeable}>
        <View style={[styles.paginationContainer, { top: bulletYOffset - 30 }]}>
          <View style={styles.paginationInside}>
            {Array.from({ length: purchaseProducts.length }, (_, k) => k).map(
              (num, i) => (
                <Pagination
                  key={num}
                  backgroundColor={colors.theme.cta}
                  currentIndex={index}
                  index={i}
                  normalWidth={5}
                  normalColor={
                    colors.typography.vampireBlack + convertBase100ToHex(20)
                  }
                />
              )
            )}
          </View>
        </View>
      </Show>
      <View style={styles.buttonWrapper}>
        <PrimaryButton
          isLoading={loading}
          label={buttonLabel ?? ''}
          isDisabled={
            loading || selectedPlans[index]
              ? selectedPlans[index].isDisabled
              : false
          }
          onPress={onPressPurchase}
        />
        {selectedPlans[index] && Platform.OS === 'android' ? (
          <Pressable onPress={openTermsOfUseModal}>
            <StyledText style={styles.termsText} variant="c1-m">
              Terms of use
            </StyledText>
          </Pressable>
        ) : null}
      </View>
      {/* pending modal */}
      <PaymentPendingModal
        ref={pendingLottieRef}
        isModalVisible={pendingModalVisivle}
        onShow={() => pendingLottieRef.current?.play()}
        onClose={() => {
          // logErrorEvents('Pending, okay button', {
          //   groupType: selectedPlans[index]?.productDetails?.groupType,
          // });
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
          groupType={currentGroupType ?? 'SUBSCRIPTION'}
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
      {selectedPlans[index] ? ( //TODO: terms of use check
        <Modal statusBarTranslucent transparent visible={termsOfUseVisible}>
          <TermsOfUseModal
            buttonLabel={buttonLabel ?? ''}
            currentPlan={selectedPlans[index]}
            onClose={closeTermsOfUseModal}
          />
        </Modal>
      ) : null}
    </ScreenFrame>
  );
};
export default AIPlansScreen;
