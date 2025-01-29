import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, View, ViewStyle, AppState, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedLottieView from 'lottie-react-native';
import { getProducts, IapIosSk2 } from 'react-native-iap';

import { colors, dimensions, gradients } from '@foundation';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';

import { ErrorData, OnClickPlan, Props } from './types';
import styles from './styles';
import { CrossIcon, ScreenFrame, TopNavIconButton } from '@components';
import {
  useFetchOfferProducts,
  useFetchProducts,
  useOfferLimitMutation,
  useOfferSignatureMutation,
  useSaveOfferInteractionMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  getPurchaseButtonLabel,
  getUniqueSkus,
  sortPlansByPopularity,
} from '../Pricing/utils';
import { Baseplan, CardMetaItem, OfferVisibleOn } from '@types';
import { OfferCard } from './components';
import {
  LoaderModal,
  PaymentErrorModal,
  PaymentPendingModal,
  PaymentSuccessModal,
} from '../Pricing/components';
import { usePurchaseHandler } from '../../hooks';
import transformOfferbaseplan from '../../../PremiumDiscount/utils/transformOfferbaseplan';
import { SaveOfferInteractionPayload } from '@api/v1/products/types';
import { OfferSignatureResponse } from '@api/v1/iap/types';

const purchasableGroupTypesMap = {
  SUPERLIKE: 'superlike',
  COMPLIMENT: 'compliment',
  TWO_X_MEMES: 'twoXMemes',
  SUBSCRIPTION: 'subscription',
  READ_RECEIPT: 'readReceipt',
};

const TEST_ID = 'AS_SUBSCRIPTION_Y_1_v1713265834';
const TEST_GROUP_ID = 'Premium_subscription_v2';
console.log({ TEST_GROUP_ID, TEST_ID });

const OfferScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const { data: offerProducts } = useFetchOfferProducts({});
  const { mutateAsync } = useOfferSignatureMutation({});
  const { data: userUuid = '' } = useUserDetailsQuery({
    select: (data) => data.userUuid,
  });
  const { data } = useFetchProducts();

  const purchasedRef = useRef(false);
  const firstTimeRef = useRef(true);

  const logErrorEvents = useCallback(
    (eventName: string, properties?: Record<string, string>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PurchaseOfferFailedPopup,
        eventName,
        properties: properties ?? undefined,
      });
    },
    []
  );

  const logPurchaseScreenEvents = useCallback(
    (eventName: string, properties?: Record<string, string | number>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PurchaseOfferScreen,
        eventName,
        properties: properties ?? undefined,
      });
    },
    []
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

  const assetMeta: CardMetaItem = useMemo(() => {
    if (!offerProducts)
      return {
        footerText: '',
        titleDesc: '',
        itemDescUrl: '',
      };
    return offerProducts.cardMeta[
      purchasableGroupTypesMap[route.params.groupType]
    ];
  }, [offerProducts, route.params.groupType]);

  // Reference to the success animation
  const successLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the error animation
  const errorLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the pending animation
  const pendingLottieRef = useRef<AnimatedLottieView>(null);

  // Reference to the loader animation
  const loaderLottieRef = useRef<AnimatedLottieView>(null);

  const [selectedDiscount, setSelectedDiscount] = useState(15);
  const [selectedBasePlan, setSelectedBasePlan] = useState<Baseplan>();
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

  const [offerSignatures, setOfferSignatures] =
    useState<OfferSignatureResponse['data']['signatureDetails']>();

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
            base_plan_identifier: selectedBasePlan?.id ?? '',
            product_sku_id: selectedBasePlan?.skuId ?? '',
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
      selectedBasePlan?.id,
      selectedBasePlan?.skuId,
    ]
  );

  const onError = useCallback(
    (error: string, pending: boolean, errorCode: string) => {
      stopLoading();
      if (!error) return;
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
    [logErrorEvents, onSaveInteraction, route.params.groupType, stopLoading]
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
    if (offerProducts) {
      const uniqueSkus = getUniqueSkus(offerProducts.data);
      getProducts({ skus: uniqueSkus.consumable });
      AnalyticsManager.logEvent({
        eventType: EventEnum.PurchaseOfferScreen,
        eventName: 'Appeared',
        properties: { group_type: route.params.groupType },
      });
    }
  }, [offerProducts, route.params.groupType]);

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', () => {
      if (!purchasedRef.current) {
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
  }, [navigation, onSaveInteraction, route.params, saveOfferInteraction]);

  const { initiatePurchase, initiateSubscription } = usePurchaseHandler(
    {
      baseplanId: selectedBasePlan?.id ?? '',
      skuId: selectedBasePlan?.skuId ?? '',
      // skuId: TEST_ID,
      skuType:
        route.params.groupType === 'SUBSCRIPTION'
          ? 'SUBSCRIPTION'
          : 'CONSUMABLE',
    },
    'offer',
    onSuccess,
    onError
  );

  const baseplans: Baseplan[] = useMemo(() => {
    if (!offerProducts) return [];
    if (!(route.params.groupType in offerProducts.data)) return [];
    const skus = sortPlansByPopularity(
      offerProducts.data[route.params.groupType]
    );
    const baseplans: Baseplan[] = [];
    skus.forEach((sku) => {
      sku.baseplans.forEach((baseplan) => {
        baseplans.push(baseplan);
        // The below logic should ideally be in a useEffect but since we know this is only called once, it's fine here
        if (baseplan.isPopular) {
          setSelectedBasePlan(baseplan);
          setSelectedDiscount(baseplan.discountPercentage ?? 0);
          const { label } = getPurchaseButtonLabel(
            baseplan,
            route.params.groupType !== 'SUBSCRIPTION',
            route.params.groupType
          );
          setButtonLabel(label);
        }
      });
    });
    return baseplans;
  }, [offerProducts, route.params.groupType]);

  const baseplansSubscription: Baseplan[] = useMemo(() => {
    const parentScreen = OfferVisibleOn.MATCH_REC;
    if (!data || !offerProducts) return [];
    if (!(route.params.groupType in data.data)) return [];
    const skus = sortPlansByPopularity(data.data[route.params.groupType]);
    const offerSkus = sortPlansByPopularity(
      offerProducts.data[route.params.groupType]
    );
    const baseplans: Baseplan[] = [];

    const setPopularPlan = (plan: Baseplan) => {
      setSelectedBasePlan(plan);
      const { label } = getPurchaseButtonLabel(
        plan,
        false,
        route.params.groupType
      );
      setButtonLabel(label);
    };

    skus.forEach((sku) => {
      sku.baseplans.forEach((baseplan) => {
        const hasOffers = baseplan.offers.length > 0;

        if (hasOffers) {
          const planCopies = transformOfferbaseplan(baseplan, parentScreen);
          baseplans.push(...planCopies);
          // The below logic should ideally be in a useEffect but since we know this is only called once, it's fine here
          if (baseplan.isPopular) {
            setPopularPlan(baseplan);
          }
        }
      });
    });

    for (const sku of offerSkus) {
      for (const plan of sku.baseplans) {
        if (plan.validityType === 'LIFETIME') {
          baseplans.push(plan);
          if (plan.isPopular) {
            setPopularPlan(plan);
          }
          break;
        }
      }
    }

    return baseplans;
  }, [data, offerProducts, route.params.groupType]);

  const fetchOffers = useCallback(async () => {
    const appToken = userUuid;
    const planMap = baseplans.map((item) => {
      const offers = item.offers;
      return offers.map((offer) => ({
        offerId: offer.id,
        productId: item.skuId,
      }));
    });
    const { data } = await mutateAsync({
      offer_details: planMap.flat().map((item) => ({
        app_account_token: appToken,
        offer_identifier: item.offerId,
        product_sku_id: item.productId,
      })),
    });
    setOfferSignatures(data.data.signatureDetails);
  }, [baseplans, mutateAsync, userUuid]);

  const getMetricsFromLabel = useCallback((label: string) => {
    const metrics = label.split(' ');
    if (metrics[1] == 'Lifetime') {
      return { validityCount: 10000, validityType: 'Lifetime' };
    } else {
      return { validityCount: parseInt(metrics[1]), validityType: metrics[2] };
    }
  }, []);

  const checkIfEligibleForIntroOffer = useCallback(
    async (skuId: string) => {
      if (Platform.OS !== 'ios') return true;
      const status = await IapIosSk2.subscriptionStatus(skuId);
      console.log({ status });
      const sku = data?.data[route.params.groupType].find(
        (sku) => sku.skuId === skuId
      );
      if (!sku || !sku.subscriptionGroupIdentifier) return true;
      const isEligible = await IapIosSk2.isEligibleForIntroOffer(
        sku.subscriptionGroupIdentifier
        // TEST_GROUP_ID
      );
      return isEligible;
    },
    [data, route.params.groupType]
  );
  console.log({ checkIfEligibleForIntroOffer });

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
        product_sku_id: plan.skuId,
        base_pkan_identifier: plan.id,
      });
    },
    [getMetricsFromLabel, logPurchaseScreenEvents, route.params.groupType]
  );

  const onPressPurchase = useCallback(async () => {
    const { validityCount, validityType } = getMetricsFromLabel(buttonLabel);
    setSuccessPurchaseLabel(`You bought ${buttonLabel.slice(4)}`);
    const offerId = selectedBasePlan?.selectedOfferId ?? '';

    logPurchaseScreenEvents('Buy Button', {
      groupType: route.params.groupType,
      validityCount,
      validityType,
      product_sku_id: selectedBasePlan?.skuId ?? '',
      base_pkan_identifier: selectedBasePlan?.id ?? '',
    });
    startLoading();
    if (route.params.groupType === 'SUBSCRIPTION') {
      // const isEligibleForIntroOffer = await checkIfEligibleForIntroOffer(
      //   selectedBasePlan?.skuId ?? ''
      //   // TEST_ID
      // );
      const iosOfferDetails =
        Platform.OS === 'ios' && offerSignatures
          ? offerSignatures[offerId]
          : undefined;

      initiateSubscription(
        selectedBasePlan?.skuId ?? '',
        selectedBasePlan?.id ?? '',
        offerId,
        iosOfferDetails
      );
    } else {
      initiatePurchase(selectedBasePlan?.skuId ?? '');
    }
  }, [
    getMetricsFromLabel,
    buttonLabel,
    selectedBasePlan,
    logPurchaseScreenEvents,
    route.params.groupType,
    startLoading,
    offerSignatures,
    initiateSubscription,
    initiatePurchase,
  ]);

  useEffect(() => {
    if (firstTimeRef.current) {
      if (Platform.OS === 'ios') {
        fetchOffers();
        firstTimeRef.current = false;
      }
    }
  }, [fetchOffers]);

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
            footerText={assetMeta.footerText}
            gifUri={assetMeta.itemDescUrl}
            groupType={route.params.groupType}
            selectedDiscount={selectedDiscount}
            selectedPlan={selectedBasePlan}
            title={assetMeta.titleDesc}
            baseplans={
              route.params.flow === 'PREMIUM_NUDGE'
                ? baseplansSubscription
                : baseplans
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
        isModalVisible={errorData.isModalVisible}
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

export default OfferScreen;
