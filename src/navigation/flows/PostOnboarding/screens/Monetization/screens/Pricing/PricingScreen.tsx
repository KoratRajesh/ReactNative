import { AnalyticsManager, EventEnum } from '@managers';
import {
  BottomSheet,
  BottomSheetRef,
  PrimaryButton,
  ScreenFrame,
  ShareIcon,
  Show,
  StyledText,
} from '@components';
import { PurchasableGroupTypes } from '@types';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { Dimensions, Modal, Platform, Pressable, View } from 'react-native';
import {
  Header,
  LoaderModal,
  Pagination,
  PaymentErrorModal,
  PaymentPendingModal,
  PaymentSuccessModal,
  ReadReceiptsInfoSheet,
  TermsOfUseModal,
} from './components';
import { getProducts } from 'react-native-iap';
import type { Props, SelectedPlan } from './types';
import { colors, dimensions } from '@foundation';
import { getMetricsFromLabel, getSelectedPlanIdsForFlow } from '../../utils';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useFetchAvailableItems,
  useFetchFlowProducts,
  useFetchInitData,
  useFetchOfferProducts,
  usePaginatedShortcutMatchQuery,
  useUserDetailsQuery,
} from '@hooks';
import { usePurchaseHandler } from '../../hooks';

import AnimatedLottieView from 'lottie-react-native';
import { PauseInfoModal } from '@navigation/flows/Common';
import PricingItem from './components/PricingItem';
import { Timer } from '../OffersScreen/OffersScreen';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSendAdEvents } from './hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import {
  FlowScreenProductsResponse,
  ProductDetails,
} from '@api/v1/products/types';
import getUniqueSkusForFlow from '../../utils/getUniqueSkusForFlow';

const PricingScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  // const { offerSignatures, getSubscriptionOfferBaseplans } = useOfferUtils({
  //   parentScreen: OfferVisibleOn.PURCHASE_SCREEN,
  // });

  const itemsFetchRef = useRef(false);

  // Reference to the success animation
  const successLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the error animation
  const errorLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the pending animation
  const pendingLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the loader animation
  const loaderLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the carousel component
  const carouselRef = useRef<ICarouselInstance>(null);

  // Reference to readReceipts bottom sheet component
  const readReceiptsBottomSheetRef = useRef<BottomSheetRef>(null);

  // Reference to track if user attempted to buy anything, we could have used the state isPlanChanged, but in case of payment failures, it won't be useful
  const purchaseTrackerRef = useRef(false);

  // Flag to check if data is transformed
  const isDataTransformed = useRef(false);
  const { data: profilesList } = usePaginatedShortcutMatchQuery();
  const shortcutScreen = useMemo(
    () => profilesList?.pages?.[0]?.shortcutScreen ?? null,
    [profilesList?.pages]
  );

  // const { data, refetch: refetchProducts } = useFetchProducts({});
  const { data: products, refetch: refetchProducts } = useFetchFlowProducts({
    flowName: ProductFlow.PurchaseFlow,
  });

  const purchaseProducts: FlowScreenProductsResponse[] = useMemo(() => {
    const flowData = products?.data?.flowDetails;
    if (!flowData) return [];
    const flowDetails = flowData[ProductFlow.PurchaseFlow];
    return shortcutScreen ? [...flowDetails, shortcutScreen] : flowDetails;
  }, [products?.data?.flowDetails, shortcutScreen]);

  // const flowProductsList = useMemo(() => {
  //   if (!flowProducts) return [];
  //   const grouped = flowProducts.data['purchase_flow'].productDetails.reduce(
  //     (acc, product) => {
  //       acc[product.groupType] = [...(acc[product.groupType] || []), product];
  //       return acc;
  //     },
  //     {} as Record<string, ProductDetails[]>
  //   );
  //   const listToReturn: ProductDetails[][] = [];
  //   Object.entries(grouped).forEach(([, products]) => {
  //     listToReturn.push(products);
  //   });
  //   return listToReturn;
  // }, [flowProducts]);

  // const { data: offerProducts, refetch: refetchOfferProducts } =
  //   useFetchOfferProducts({});
  const { refetch: refetchOfferProducts } = useFetchOfferProducts({});
  const { data: hasPremium } = useFetchAvailableItems({
    select: (data) => data.hasPremium,
  });

  const [index, setIndex] = useState(0);
  const [selectedPlans, setSelectedPlans] = useState<SelectedPlan[]>([]);

  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
  const [errorModalVisivle, setErrorModalVisivle] = useState(false);
  const [hasInitiatedPurchase, setHasInitiatedPurchase] = useState(false);
  const [successModalVisivle, setSuccessModalVisivle] = useState(false);
  const openSuccessModal = useCallback(() => setSuccessModalVisivle(true), []);
  const closeSuccessModal = useCallback(
    () => setSuccessModalVisivle(false),
    []
  );

  const [termsOfUseVisible, setTermsOfUseVisible] = useState(false);
  const openTermsOfUseModal = useCallback(() => setTermsOfUseVisible(true), []);
  const closeTermsOfUseModal = useCallback(
    () => setTermsOfUseVisible(false),
    []
  );

  const [isCarouselSwipeable, setIsCarouselSwipeable] = useState(
    route.params.isSwipeable
  );
  const [loading, setLoading] = useState(false);
  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);

  const [bulletYOffset, setBulletYOffset] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [errorCode, setErrorCode] = useState<string>();

  const { data: initData, refetch: refetchInitData } = useFetchInitData({
    select: (data) => ({
      showPriceWhilePurchase: data.showPriceWhilePurchase,
      isWomensDayCampaignActive: data.isWomensDayCampaignActive,
    }),
  });

  const [showPauseModal, setShowPauseModal] = useState(false);

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({ pauseStatus: data.pauseStatus, gender: data.gender }),
  });

  const logErrorEvents = useCallback(
    (eventName: string, properties?: Record<string, string>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PaymentFailedPopup,
        eventName,
        properties: properties
          ? {
              ...properties,
              source: route.params.source,
            }
          : {
              source: route.params.source,
            },
      });
    },
    [route.params.source]
  );

  const logPurchaseScreenEvents = useCallback(
    (eventName: string, properties?: Record<string, string | number>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PurchaseOptionsScreen,
        eventName,
        properties: properties
          ? {
              ...properties,
              source: route.params.source,
            }
          : {
              source: route.params.source,
            },
      });
    },
    [route.params.source]
  );

  // const checkIfEligibleForIntroOffer = useCallback(
  //   async (skuId: string) => {
  //     if (Platform.OS !== 'ios') return true;
  //     const sku = data?.data[route.params.groupType].find(
  //       (sku) => sku.skuId === skuId
  //     );
  //     if (!sku || !sku.subscriptionGroupIdentifier) return true;
  //     const isEligible = await IapIosSk2.isEligibleForIntroOffer(
  //       sku.subscriptionGroupIdentifier
  //     );
  //     return isEligible;
  //   },
  //   [data, route.params.groupType]
  // );

  const isPremiumNudgeVisible = useMemo(() => {
    const excludedNudgeGroupTypes: PurchasableGroupTypes[] = [
      'SHORTCUT_PROFILE',
      'READ_RECEIPT',
    ];
    return (
      !isCarouselSwipeable &&
      !hasPremium &&
      selectedPlans[index] &&
      !excludedNudgeGroupTypes.includes(
        selectedPlans[index]?.productDetails?.groupType
      )
    );
  }, [hasPremium, index, isCarouselSwipeable, selectedPlans]);

  const { sendEvents } = useSendAdEvents();

  const onError = useCallback(
    (error: string, pending: boolean, errorCode: string) => {
      if (error) {
        stopLoading();
        if (pending) {
          setPendingModalVisivle(true);
          logErrorEvents('Payment pending', {
            groupType: selectedPlans[index]?.productDetails?.groupType,
            reason: error ?? '',
            errorCode,
          });
          return;
        }
        setErrorMessage(error);
        setErrorCode(errorCode);
        logErrorEvents('Appeared', {
          groupType: selectedPlans[index]?.productDetails?.groupType,
          reason: error ?? '',
          errorCode,
        });
        if (errorCode !== 'E_USER_CANCELLED') {
          setErrorModalVisivle(true);
        } else {
          purchaseTrackerRef.current = false;
          setErrorModalVisivle(false);
          setErrorMessage(undefined);
          setErrorCode(undefined);
        }
      }
    },
    [index, logErrorEvents, selectedPlans, stopLoading]
  );

  const queryClient = useQueryClient();
  const refetchProfiles = useCallback(() => {
    queryClient.invalidateQueries({
      queryKey: QueryKeyGenerator.ShortcutPendingMatches(),
    });
  }, [queryClient]);

  const onSuccess = useCallback(() => {
    stopLoading();
    if (
      selectedPlans[index]?.productDetails?.groupType === 'SHORTCUT_PROFILE'
    ) {
      refetchProfiles();
    }
    const { validityCount, validityType } = getMetricsFromLabel(
      selectedPlans[index].label
    );
    purchaseTrackerRef.current = true;
    sendEvents();
    AnalyticsManager.logEvent({
      eventType: EventEnum.PaymentSuccessPopup,
      eventName: 'Appeared',
      properties: {
        validityCount,
        validityType,
        groupType: selectedPlans[index]?.productDetails?.groupType,
      },
    });
    openSuccessModal();
  }, [
    index,
    openSuccessModal,
    refetchProfiles,
    selectedPlans,
    sendEvents,
    stopLoading,
  ]);

  const onSuccessAnimationFinish = () => {
    closeSuccessModal();
    setTimeout(() => {
      navigateToPrevScreen();
    }, 200);
  };
  const isOfferActive = useMemo(
    () =>
      products?.data?.profileLandingConfig?.premiumOfferBubbleMeta?.show ??
      false
        ? !hasPremium
        : false,
    [
      hasPremium,
      products?.data.profileLandingConfig?.premiumOfferBubbleMeta?.show,
    ]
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
    isOfferActive ? 'offer' : 'normal',
    onSuccess,
    onError
  );

  const setHeight = useCallback((height: number) => {
    setBulletYOffset(height);
  }, []);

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

  // const orderedList: SKU[][] = useMemo(() => {
  //   if (!data) return [];
  //   const listToReturn: SKU[][] = [];

  //   const subscriptions = data.data['SUBSCRIPTION'];

  //   const offerLifetime = offerProducts?.data['SUBSCRIPTION']?.find(
  //     (item) => item.type === 'CONSUMABLE'
  //   );
  //   const normalLifeTimeIndex = subscriptions.findIndex(
  //     (item) => item.type === 'CONSUMABLE'
  //   );

  //   if (
  //     initData?.isWomensDayCampaignActive &&
  //     offerLifetime &&
  //     normalLifeTimeIndex !== -1
  //   ) {
  //     subscriptions[normalLifeTimeIndex] = offerLifetime;
  //   } else if (isOfferActive) {
  //     subscriptions[normalLifeTimeIndex] = offerLifetime;
  //   }

  //   const shortcutData = data.data['SHORTCUT_PROFILE']?.filter((item) =>
  //     shortcutProducts.includes(item.skuId)
  //   );
  //   listToReturn.push(sortPlansByPopularity(subscriptions));

  //   listToReturn.push(sortPlansByPopularity(data.data['SUPERLIKE']));
  //   listToReturn.push(sortPlansByPopularity(data.data['COMPLIMENT']));
  //   listToReturn.push(sortPlansByPopularity(data.data['TWO_X_MEMES']));
  //   listToReturn.push(sortPlansByPopularity(data.data['READ_RECEIPT']));
  //   if (shortcutData.length > 0)
  //     listToReturn.push(sortPlansByPopularity(shortcutData));
  //   return listToReturn;
  // }, [
  //   data,
  //   offerProducts?.data,
  //   initData?.isWomensDayCampaignActive,
  //   isOfferActive,
  //   shortcutProducts,
  // ]);

  const initialIndex = useMemo(() => {
    return purchaseProducts.length > 0
      ? purchaseProducts.findIndex((item) => {
          return (
            item.productDetails[0].groupType === route.params.groupType &&
            item.productDetails[0].availableOn != 'FREE_PREMIUM'
          );
        })
      : -1;
  }, [purchaseProducts, route.params.groupType]);

  // Set initial index for buying a particular item [compliment,read-receipt etc]
  useEffect(() => {
    if (initialIndex >= 0) {
      setIndex(initialIndex);
    }
  }, [initialIndex]);

  useEffect(() => {
    if (purchaseProducts.length > 0) {
      const { selectedPlanIds } = getSelectedPlanIdsForFlow(
        purchaseProducts.map((flow) => flow.productDetails)
      );
      if (!isDataTransformed.current) {
        setSelectedPlans(selectedPlanIds);
        isDataTransformed.current = true;
      }
    }
  }, [purchaseProducts]);

  useEffect(() => {
    if (purchaseProducts && !itemsFetchRef.current) {
      const uniqueSkus = getUniqueSkusForFlow(purchaseProducts);
      getProducts({ skus: uniqueSkus.consumable });
      itemsFetchRef.current = true;
    }
  }, [purchaseProducts]);

  const onPressPremiumNudge = useCallback(() => {
    logPurchaseScreenEvents('Open Premium Purchase Screen V2', {
      via: selectedPlans[index]?.productDetails?.groupType,
    });
    setIsCarouselSwipeable(true);
    carouselRef.current?.scrollTo({ index: 0 });
    setIsCarouselSwipeable(true);
  }, [index, logPurchaseScreenEvents, selectedPlans]);

  const onSelectPlan = useCallback(
    (plan: ProductDetails, label: string, productDetails: ProductDetails) => {
      const { validityCount, validityType } = getMetricsFromLabel(label);
      if (selectedPlans.length > 0)
        logPurchaseScreenEvents('Option Selected', {
          validityCount,
          validityType,
          groupType: selectedPlans[index]?.productDetails?.groupType,
          product_sku_id: productDetails?.productSkuId,
          base_pkan_identifier: plan.basePlanIdentifier,
        });
      setSelectedPlans((prevData) => {
        const newData = [...prevData];
        newData[index] = {
          id: plan.basePlanIdentifier,
          label,
          productDetails,
          isDisabled: plan.isDisabled,
          price: plan.price,
          selectedOfferId: plan.offerIdentifier, // If we are rendering offers, we always select the offer
        };
        return newData;
      });
    },
    [index, logPurchaseScreenEvents, selectedPlans]
  );

  const label = useMemo(() => {
    return selectedPlans
      ? selectedPlans[index]
        ? selectedPlans[index]?.productDetails?.label === 'Days'
          ? `Days of 2x Memes`
          : selectedPlans[index]?.productDetails?.label
        : ''
      : '';
  }, [index, selectedPlans]);

  useEffect(() => {
    if (userData?.pauseStatus) {
      setShowPauseModal(true);
    } else {
      setShowPauseModal(false);
    }
  }, [userData?.pauseStatus]);

  const onPressPurchase = useCallback(async () => {
    const { productDetails, id } = selectedPlans[index];
    setHasInitiatedPurchase(true);
    const { validityCount, validityType } = getMetricsFromLabel(
      selectedPlans[index].label
    );
    logPurchaseScreenEvents('Buy Button', {
      groupType: selectedPlans[index]?.productDetails?.groupType,
      validityCount,
      validityType,
      product_sku_id: productDetails?.productSkuId,
      base_pkan_identifier: id,
    });
    startLoading();
    const currentPlan = selectedPlans[index];

    if (currentPlan?.productDetails?.type === 'SUBSCRIPTION') {
      initiateSubscription(
        currentPlan?.productDetails?.productSkuId,
        currentPlan?.id,
        currentPlan?.selectedOfferId ?? undefined,
        undefined
      );
    } else {
      initiatePurchase(currentPlan?.productDetails?.productSkuId);
    }
  }, [
    index,
    selectedPlans,
    initiatePurchase,
    initiateSubscription,
    logPurchaseScreenEvents,
    startLoading,
  ]);

  const buttonLabel = useMemo(() => {
    if (selectedPlans[index]?.isDisabled) {
      return 'Your plan is currently active';
    }
    const slicedLabel = selectedPlans[index]?.label
      .split(' ')
      .slice(0, -2)
      .join(' ');
    return initData?.showPriceWhilePurchase
      ? selectedPlans[index]?.label
      : slicedLabel;
  }, [index, initData?.showPriceWhilePurchase, selectedPlans]);
  const offerEndTime = useMemo(() => {
    return (
      new Date(
        products?.data?.profileLandingConfig?.premiumOfferBubbleMeta
          ?.offerExpiresAt ?? 0
      )?.getTime() || 0
    );
  }, [
    products?.data?.profileLandingConfig?.premiumOfferBubbleMeta
      ?.offerExpiresAt,
  ]);
  const invalidateProducts = useCallback(() => {
    refetchProducts();
    refetchOfferProducts();
    refetchInitData();
  }, [refetchProducts, refetchOfferProducts, refetchInitData]);
  return (
    <ScreenFrame
      colors={[colors.common.white, colors.common.white]}
      screenName="Pricing screen"
    >
      <View style={styles.wrapper}>
        <Carousel
          ref={carouselRef}
          pagingEnabled
          data={purchaseProducts}
          defaultIndex={initialIndex >= 0 ? initialIndex : 0}
          enabled={isCarouselSwipeable}
          vertical={false}
          width={Dimensions.get('screen').width}
          panGestureHandlerProps={{
            activeOffsetX: [-10, 10],
          }}
          renderItem={({ item }) => (
            <PricingItem
              isOfferActive={isOfferActive}
              isPremiumNudgeVisible={isPremiumNudgeVisible}
              selectedState={selectedPlans}
              setHeight={setHeight}
              skus={item.productDetails}
              templateDetails={item.templateDetails}
              onPressNudge={onPressPremiumNudge}
              onSelectPlan={onSelectPlan}
            />
          )}
          onProgressChange={(_, absoluteProgress: number) => {
            if (
              carouselRef.current &&
              (absoluteProgress > 0.5 ||
                carouselRef.current?.getCurrentIndex() === 0)
            ) {
              setIndex(carouselRef.current.getCurrentIndex());
            }
          }}
        />
        <View style={[styles.header, wrapperStyles]}>
          <Header
            navigateToPrevScreen={navigateToPrevScreen}
            title={purchaseProducts[index]?.templateDetails?.headerText ?? ''}
          />
        </View>
        <Show when={isCarouselSwipeable}>
          <View
            style={[
              styles.paginationContainer,
              {
                position: 'absolute',
                left:
                  Dimensions.get('window').width / 2 -
                  purchaseProducts.length *
                    ((purchaseProducts.length - 1) * 1.5),
                top: bulletYOffset - 25,
              },
            ]}
          >
            {Array.from({ length: purchaseProducts.length }, (_, k) => k).map(
              (num, i) => (
                <Pagination
                  key={num}
                  backgroundColor={colors.primary.yaleBlue}
                  currentIndex={index}
                  index={i}
                />
              )
            )}
          </View>
        </Show>
      </View>
      <View style={styles.buttonWrapper}>
        {offerEndTime > Date.now() &&
        isOfferActive &&
        selectedPlans[index]?.productDetails?.groupType === 'SUBSCRIPTION' ? (
          <Timer
            timeInMs={offerEndTime - Date.now()}
            onTimeEnd={invalidateProducts}
          />
        ) : null}
        <PrimaryButton
          isLoading={loading}
          label={buttonLabel ?? ''}
          icon={
            selectedPlans[index] ? (
              selectedPlans[index]?.productDetails?.availableOn ===
              'FREE_PREMIUM' ? (
                <ShareIcon color={colors.common.white} strokeWidth={3} />
              ) : null
            ) : null
          }
          isDisabled={
            loading || selectedPlans[index]
              ? selectedPlans[index].isDisabled
              : false
          }
          onPress={onPressPurchase}
        />
        <View style={{ gap: 2 }}>
          <Show
            when={
              selectedPlans[index]
                ? selectedPlans[index]?.productDetails?.type === 'SUBSCRIPTION'
                : false
            }
          >
            <StyledText style={styles.metaText} variant="c1-m">
              This is a recurring subscription that you can cancel anytime
            </StyledText>
          </Show>
          <Show
            fallback={
              <View>
                {selectedPlans[index] && Platform.OS === 'android' ? (
                  <Pressable onPress={openTermsOfUseModal}>
                    <StyledText style={styles.termsText} variant="c1-m">
                      Terms of use
                    </StyledText>
                  </Pressable>
                ) : null}
              </View>
            }
            when={
              selectedPlans[index]
                ? selectedPlans[index]?.productDetails?.groupType ===
                  'READ_RECEIPT'
                : false
            }
          >
            <View>
              {selectedPlans[index] ? (
                <Pressable
                  onPress={() => {
                    logPurchaseScreenEvents('Read Receipts Info');
                    readReceiptsBottomSheetRef.current?.present();
                  }}
                >
                  <StyledText style={styles.readRecieptsText} variant="b2-m">
                    How do Read Receipts work?
                  </StyledText>
                </Pressable>
              ) : null}
            </View>
          </Show>
        </View>
      </View>

      {/* pending modal */}
      <PaymentPendingModal
        ref={pendingLottieRef}
        isModalVisible={pendingModalVisivle}
        onShow={() => pendingLottieRef.current?.play()}
        onClose={() => {
          logErrorEvents('Pending, okay button', {
            groupType: selectedPlans[index]?.productDetails?.groupType,
          });
          setPendingModalVisivle(false);
          setErrorMessage(undefined);
          setErrorCode(undefined);
        }}
      />

      {/* error modal */}
      <PaymentErrorModal
        ref={errorLottieRef}
        errorMessage={errorMessage as string}
        isModalVisible={errorModalVisivle ? hasInitiatedPurchase : false}
        label="Retry"
        onShow={() => errorLottieRef.current?.play()}
        onClose={() => {
          logErrorEvents('Retry Button', {
            groupType: selectedPlans[index]?.productDetails?.groupType,
            reason: errorMessage as string,
            errorCode: errorCode ?? '',
          });
          setErrorModalVisivle(false);
          setErrorMessage(undefined);
          setErrorCode(undefined);
        }}
      />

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

      {selectedPlans[index] ? (
        <Modal transparent visible={termsOfUseVisible}>
          <TermsOfUseModal
            buttonLabel={buttonLabel}
            currentPlan={selectedPlans[index]}
            label={label}
            onClose={closeTermsOfUseModal}
          />
        </Modal>
      ) : null}
      <BottomSheet ref={readReceiptsBottomSheetRef}>
        <ReadReceiptsInfoSheet />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default PricingScreen;
