import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, View, ViewStyle, AppState, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedLottieView from 'lottie-react-native';
import { getProducts } from 'react-native-iap';

import { colors, dimensions, gradients } from '@foundation';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';

import { ErrorData, OnClickPlan, Props } from './types';
import styles from './styles';
import { CrossIcon, ScreenFrame, TopNavIconButton } from '@components';
import {
  useFetchOfferProducts,
  useOfferLimitMutation,
  useSaveOfferInteractionMutation,
  useFetchProducts,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  getMetricsFromLabel,
  getPurchaseButtonLabel,
  getUniqueSkus,
} from '../../utils';
import { Baseplan, CardMetaItem, InitData, OfferVisibleOn, SKU } from '@types';
import { OfferCard } from './components';
import {
  LoaderModal,
  PaymentErrorModal,
  PaymentPendingModal,
  PaymentSuccessModal,
} from '../Pricing/components';
import { useOfferUtils, usePurchaseHandler } from '../../hooks';
import { SaveOfferInteractionPayload } from '@api/v1/products/types';
import usePurchaseHandlerv2 from '../../hooks/usePurchaseHandlerv2';
import { queryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

const purchasableGroupTypesMap = {
  SUPERLIKE: 'superlike',
  COMPLIMENT: 'compliment',
  TWO_X_MEMES: 'twoXMemes',
  SUBSCRIPTION: 'subscription',
  READ_RECEIPT: 'readReceipt',
};

const OfferScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const { data: offerProducts } = useFetchOfferProducts({});
  const { data: products } = useFetchProducts({});

  const purchasedRef = useRef(false);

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

  const {
    getConsumableOfferBaseplans,
    getSubscriptionOfferBaseplans,
    offerSignatures,
  } = useOfferUtils({
    parentScreen: OfferVisibleOn.MATCH_REC,
  });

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

  const selectedSku: SKU | undefined = useMemo(() => {
    const findSku = (data?: Record<string, SKU[]>) =>
      data?.[route.params.groupType]?.find(
        (item) => item.skuId === selectedBasePlan?.skuId
      );

    return findSku(offerProducts?.data) ?? findSku(products?.data);
  }, [
    offerProducts,
    products,
    route.params.groupType,
    selectedBasePlan?.skuId,
  ]);

  const initData: InitData | undefined = queryClient.getQueryData(
    QueryKeyGenerator.InitData()
  );
  const purchaseHandlerv1 = usePurchaseHandler(
    {
      baseplanId: selectedBasePlan?.id ?? '',
      skuId: selectedBasePlan?.skuId ?? '',
      skuType: selectedSku?.type ?? 'CONSUMABLE',
    },
    'offer',
    onSuccess,
    onError
  );
  const purchaseHandlerv2 = usePurchaseHandlerv2(
    {
      baseplanId: selectedBasePlan?.id ?? '',
      skuId: selectedBasePlan?.skuId ?? '',
      skuType: selectedSku?.type ?? 'CONSUMABLE',
    },
    'offer',
    onSuccess,
    onError
  );

  const purchaseHandler = initData?.isRevenuecatEnabled
    ? purchaseHandlerv2
    : purchaseHandlerv1;
  const { initiatePurchase, initiateSubscription } = purchaseHandler;
  const consumableBaseplans: Baseplan[] = useMemo(() => {
    const plans = getConsumableOfferBaseplans(route.params.groupType);
    return plans;
  }, [getConsumableOfferBaseplans, route.params.groupType]);

  const subscriptionBaseplans: Baseplan[] = useMemo(() => {
    const plans = getSubscriptionOfferBaseplans(route.params.groupType);
    return plans;
  }, [getSubscriptionOfferBaseplans, route.params.groupType]);

  const baseplans = useMemo(() => {
    return route.params.flow === 'PREMIUM_NUDGE'
      ? subscriptionBaseplans
      : consumableBaseplans;
  }, [subscriptionBaseplans, consumableBaseplans, route.params.flow]);

  const handlePopularBasePlan = useCallback(
    (baseplan: Baseplan) => {
      if (baseplan.isPopular) {
        // temporary for valentine's day
        setSelectedBasePlan(baseplan);
        setSelectedDiscount(baseplan.discountPercentage ?? 0);
        const { label } = getPurchaseButtonLabel(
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
        product_sku_id: plan.skuId,
        base_pkan_identifier: plan.id,
      });
    },
    [logPurchaseScreenEvents, route.params.groupType]
  );

  const onPressPurchase = useCallback(async () => {
    const { validityCount, validityType } = getMetricsFromLabel(buttonLabel);
    setSuccessPurchaseLabel(`You bought ${buttonLabel.slice(4)}`);
    const offerId = selectedBasePlan?.selectedOfferId ?? '';
    setHasInitiatedPurchase(true);

    logPurchaseScreenEvents('Buy Button', {
      groupType: route.params.groupType,
      validityCount,
      validityType,
      product_sku_id: selectedBasePlan?.skuId ?? '',
      base_pkan_identifier: selectedBasePlan?.id ?? '',
    });
    startLoading();
    if (
      route.params.groupType === 'SUBSCRIPTION' &&
      validityType !== 'Lifetime'
    ) {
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
    buttonLabel,
    selectedBasePlan?.selectedOfferId,
    selectedBasePlan?.skuId,
    selectedBasePlan?.id,
    logPurchaseScreenEvents,
    route.params.groupType,
    startLoading,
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
            footerText={assetMeta.footerText}
            gifUri={assetMeta.itemDescUrl}
            groupType={route.params.groupType}
            selectedDiscount={selectedDiscount}
            selectedPlan={selectedBasePlan}
            title={assetMeta.titleDesc}
            baseplans={
              route.params.flow === 'PREMIUM_NUDGE'
                ? subscriptionBaseplans
                : consumableBaseplans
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

export default OfferScreen;
