import {
  PurchaseDropOffPayload,
  TemplateProductsDetails,
} from '@api/v1/products/types';
import {
  CrossIcon,
  OutlinedText,
  PlusWithBgIcon,
  PrimaryButton,
  ScreenFrame,
  StyledText,
} from '@components';
import ModalWrapper from '@components/oasis/ModalWrapper';
import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import { useFetchSingleFlowProducts, usePurchaseDropOffMutation } from '@hooks';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { AnalyticsManager, EventEnum } from '@managers';
import { useQueryClient } from '@providers';
import { useFocusEffect } from '@react-navigation/native';
import { PurchasableGroupTypes } from '@types';
import { QueryKeyGenerator, debounce } from '@utils';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { FlatList, ScrollView } from 'react-native-gesture-handler';
import { getProducts } from 'react-native-iap';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useOfferUtils, usePurchaseHandler } from '../../hooks';
import {
  getMetricsFromLabel,
  getSelectedPlanIdsForFlow,
  getUniqueSkusForFlow,
} from '../../utils';
import {
  LoaderModal,
  PaymentFailedModal,
  PaymentPendingModal,
  PaymentSuccessWithInfoModal,
  TermsOfUseModal,
} from '../Pricing/components';
import { useSendAdEvents } from '../Pricing/hooks';
import styles from './styles';
import { ComboOfferDetailProps, Props, SelectedPlan } from './types';

const ComboOfferScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const itemsFetchRef = useRef(false);

  const { data: products } = useFetchSingleFlowProducts({
    flowName: ProductFlow.ComboOffer,
  });
  const { offerSignatures } = useOfferUtils({
    flowName: ProductFlow.ComboOffer,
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

  const { sendEvents } = useSendAdEvents();

  const onPressSuccessModalActionButton = () => {
    closeWithInfoSuccessModal();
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
    return products?.data?.flowDetails?.[ProductFlow.ComboOffer] ?? [];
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

  const queryClient = useQueryClient();
  const refetchProfiles = useCallback(() => {
    queryClient.invalidateQueries({
      queryKey: QueryKeyGenerator.ShortcutPendingMatches(),
    });
  }, [queryClient]);

  const onSuccess = useCallback(() => {
    stopLoading();
    if (selectedPlans[index]?.productDetails?.groupType === 'CMB__SCP_BSP') {
      refetchProfiles();
    }
    const { validityCount, validityType } = getMetricsFromLabel(
      selectedPlans[index]?.label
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
    openWithInfoSuccessModal();
  }, [
    index,
    logScreenEvents,
    openWithInfoSuccessModal,
    refetchProfiles,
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
      const { productDetails: planDetails } = selectedPlans[index] || {};
      if (planDetails) {
        const dropOffPayload: PurchaseDropOffPayload = {
          drop_off_type,
          flow_name: ProductFlow.ComboOffer,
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
      baseplanId: selectedPlans[index]?.id ?? '',
      skuId: selectedPlans[index]?.productDetails?.productSkuId ?? '',
      skuType: selectedPlans[index]?.productDetails?.type ?? '',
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
    const { productDetails, id, label, selectedOfferId } =
      selectedPlans[index] || {};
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
    return `Get ${subLabel} for ₹${currentPlan.productDetails.price}`;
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

  const priceBeforeDiscount = useMemo<number | null>(
    () => selectedPlans?.[index]?.productDetails?.priceBeforeDiscount ?? null,
    [index, selectedPlans]
  );

  return (
    <ScreenFrame
      colors={['#C8E9FF', colors.common.white]}
      screenName="Combo Offer screen"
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
          renderItem={({ item }) => (
            <ComboOfferDetailPageView templateDetails={item.templateDetails} />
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
      <View style={styles.buttonWrapper}>
        {priceBeforeDiscount ? (
          <StyledText style={styles.originalPriceText} variant="c1-m">
            {`Original price is `}
            <StyledText
              style={styles.originalPrice}
              variant="c1-m"
            >{`₹${priceBeforeDiscount}`}</StyledText>
          </StyledText>
        ) : null}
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
      <ModalWrapper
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
      </ModalWrapper>
      {/* success modal */}
      <ModalWrapper
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={successWithInfoModalVisible ? hasInitiatedPurchase : false}
      >
        <PaymentSuccessWithInfoModal
          groupType={currentGroupType ?? ''}
          onPressFooterButton={onPressSuccessModalActionButton}
        />
      </ModalWrapper>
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
      {selectedPlans[index] ? (
        <ModalWrapper
          statusBarTranslucent
          transparent
          visible={termsOfUseVisible}
        >
          <TermsOfUseModal
            isForComboPlan
            buttonLabel={buttonLabel ?? ''}
            currentPlan={selectedPlans[index]}
            onClose={closeTermsOfUseModal}
          />
        </ModalWrapper>
      ) : null}
    </ScreenFrame>
  );
};

const ComboOfferDetailPageView = ({
  templateDetails,
}: ComboOfferDetailProps) => {
  const renderItem = ({
    item,
    index,
  }: {
    item: TemplateProductsDetails;
    index: number;
  }) => {
    const { heroAssetUrl, productDesc, productName } = item;
    return (
      <View>
        <LinearGradient
          style={styles.borderGradient}
          colors={
            index % 2 === 0 ? ['#BDD5E5', '#FFFFFF'] : ['#FFFFFF', '#BDD5E5']
          }
        />
        <View key={productName} style={styles.planHeaderInfoView}>
          <FastImage
            source={{ uri: heroAssetUrl }}
            style={styles.planHeaderInfoImage}
          />
          <View style={styles.productInfoWrap}>
            <StyledText style={styles.productName}>{productName}</StyledText>
            <StyledText
              style={{ color: colors.typography.onyx, textAlign: 'center' }}
            >
              {productDesc}
            </StyledText>
          </View>
        </View>
      </View>
    );
  };

  const renderIncludesItem = ({ item }: { item: TemplateProductsDetails }) => {
    const { includesUnit, includesQty, iconAssetUrl } = item;
    return (
      <View key={iconAssetUrl} style={styles.planIncludesInfoView}>
        <FastImage source={{ uri: iconAssetUrl }} style={styles.iconAssetUrl} />
        <View style={styles.includesItemWrap}>
          <StyledText style={styles.includesQty}>{includesQty}</StyledText>
          <StyledText style={styles.includeUnit}>{includesUnit}</StyledText>
        </View>
      </View>
    );
  };

  const productsInfo = templateDetails.products ?? [];
  return (
    <ScrollView contentContainerStyle={styles.comboInfoWrap}>
      <FlatList
        contentContainerStyle={styles.comboHeaderInfoWrap}
        data={productsInfo}
        keyExtractor={(item) => item.productName}
        renderItem={renderItem}
        scrollEnabled={false}
        ItemSeparatorComponent={() => (
          <View style={styles.productInfoListSeprator}>
            <PlusWithBgIcon
              color={colors.primary.yaleBlue}
              size={dimensions[10]}
              stroke={1}
            />
          </View>
        )}
      />
      <View style={styles.bundleIncludesWrap}>
        <View style={styles.bundleIncludesTitleWrap}>
          <FastImage
            source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
            style={styles.heartDivider}
          />
          <StyledText style={styles.bundleIncludes}>BUNDLE INCLUDES</StyledText>
          <FastImage
            source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
            style={styles.heartDivider}
          />
        </View>
        <FlatList
          horizontal
          contentContainerStyle={styles.productIncludesList}
          data={productsInfo}
          keyExtractor={(item) => item.productName}
          renderItem={renderIncludesItem}
          showsHorizontalScrollIndicator={false}
          ItemSeparatorComponent={() => (
            <View style={styles.productIncludesListSeprator} />
          )}
        />
      </View>
    </ScrollView>
  );
};

export default ComboOfferScreen;
