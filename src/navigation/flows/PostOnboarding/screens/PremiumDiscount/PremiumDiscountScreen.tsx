import {
  Chip,
  Divider,
  HighlightedText,
  OutlinedText,
  PrimaryButton,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useFetchFlowProducts, useOfferLimitMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Platform, Pressable, View } from 'react-native';
import { useOfferUtils, usePurchaseHandler } from '../Monetization/hooks';
import {
  PaymentErrorModal,
  PaymentPendingModal,
  PaymentSuccessModal,
} from '../Monetization/screens/Pricing/components';
import {
  generatePlanLabelInfoForFlow,
  getMetricsFromLabel,
  getUniqueSkusForFlow,
} from '../Monetization/utils';

import FastImage from '@d11/react-native-fast-image';
import AnimatedLottieView from 'lottie-react-native';
import { getProducts } from 'react-native-iap';
import { LoaderModal } from '../Home/components';
import { PlanSection } from './components';
import styles from './styles';
import { Props } from './types';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import {
  FlowScreenProductsResponse,
  ProductDetails,
} from '@api/v1/products/types';

const flowNameMap = {
  SUPERLIKE: ProductFlow.PurchaseDropOffFlow,
  COMPLIMENT: ProductFlow.PurchaseDropOffFlow,
  TWO_X_MEMES: ProductFlow.PurchaseDropOffFlow,
  //TODO: add required flows
};

const PremiumDiscountScreen = ({ navigation, route }: Props) => {
  // const { data: offerProducts } = useFetchOfferProducts({});
  const { data: products } = useFetchFlowProducts({
    flowName: flowNameMap[route.params.groupType],
  });
  const purchaseProducts: FlowScreenProductsResponse | null = useMemo(() => {
    const flowData = products?.data?.flowDetails;
    if (!flowData) return null;
    const flow = flowNameMap[route.params.groupType];
    const flowDetails = flowData[flow];
    return flowDetails?.[0] ?? null;
  }, [products?.data, route.params.groupType]);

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

  // const { getSubscriptionOfferBaseplans, offerSignatures } = useOfferUtils({
  //   parentScreen: route.params.fromScreen,
  // });
  const { offerSignatures } = useOfferUtils({
    parentScreen: route.params.fromScreen,
  });

  /*const titleElement = useMemo(() => {
    let title: JSX.Element | null = null;
    switch (route.params.groupType) {
      case 'TWO_X_MEMES':
        title = (
          <StyledText style={styles.text} variant="h4">
            Premium users get{' '}
            <StyledText
              style={[styles.text, { color: colors.primary.blueShadesBlue_4 }]}
              variant="h4"
            >
              2x profiles
            </StyledText>{' '}
            everyday
          </StyledText>
        );
        break;
      case 'SUPERLIKE':
        title = (
          <StyledText style={styles.text} variant="h4">
            Premium users get up to{' '}
            <StyledText
              style={[styles.text, { color: colors.primary.blueShadesBlue_4 }]}
              variant="h4"
            >
              5 supervibes
            </StyledText>{' '}
            per week
          </StyledText>
        );
        break;
      case 'COMPLIMENT':
        title = (
          <StyledText style={styles.text} variant="h4">
            Premium users get up to{' '}
            <StyledText
              style={[styles.text, { color: colors.primary.blueShadesBlue_4 }]}
              variant="h4"
            >
              2 compliments
            </StyledText>{' '}
            per week
          </StyledText>
        );
        break;

      default:
        break;
    }
    return title;
  }, [route.params.groupType]);*/

  const baseplans = useMemo(() => {
    return purchaseProducts?.productDetails ?? [];
  }, [purchaseProducts?.productDetails]);
  // const baseplans = useMemo(() => {
  //   return getSubscriptionOfferBaseplans('SUBSCRIPTION');
  // }, [getSubscriptionOfferBaseplans]);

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
        eventType: EventEnum.PremiumOfferScreen,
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
      });
    },
    [logPurchaseScreenEvents]
  );

  const onError = useCallback(
    (error: string, pending: boolean, errorCode: string) => {
      stopLoading();
      if (!error) return;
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
    [logErrorEvents, stopLoading]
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
      skuType:
        selectedBasePlan?.validityType === 'Lifetime'
          ? 'CONSUMABLE'
          : 'SUBSCRIPTION',
    },
    'premium-discount',
    onSuccess,
    onError
  );
  const onPressPurchase = useCallback(() => {
    const { validityCount, validityType } = getMetricsFromLabel(buttonLabel);
    const skuId = selectedBasePlan?.productSkuId ?? '';
    const basePlanId = selectedBasePlan?.basePlanIdentifier ?? '';
    const offerId = selectedBasePlan?.offerIdentifier ?? '';

    logPurchaseScreenEvents('Buy Button', {
      groupType: 'SUBSCRIPTION',
      validityCount,
      validityType,
      product_sku_id: skuId,
      base_pkan_identifier: basePlanId,
    });

    const iosOfferDetails =
      Platform.OS === 'ios' && offerSignatures
        ? offerSignatures[offerId]
        : undefined;

    const isLifetime = validityType === 'Lifetime';
    startLoading();
    if (isLifetime) {
      initiatePurchase(skuId);
    } else {
      initiateSubscription(skuId, basePlanId, offerId, iosOfferDetails);
    }
  }, [
    buttonLabel,
    selectedBasePlan,
    logPurchaseScreenEvents,
    offerSignatures,
    startLoading,
    initiatePurchase,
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

  return (
    <Pressable style={styles.wrapper} onPress={navigateToPrevScreen}>
      <Pressable style={styles.innerWrapper}>
        <View style={styles.topWrapper}>
          <OutlinedText style={styles.title}>
            {purchaseProducts?.templateDetails?.headerText ??
              'Schmooze Premium'}
          </OutlinedText>
          <View style={styles.imageWrapper}>
            <FastImage
              resizeMode="contain"
              source={require('@images/common/ten-percent-off.webp')}
              style={styles.offImage}
            />
            <View style={styles.chip}>
              <Chip
                colorScheme="blue"
                isSelected={false}
                label="Discount for you"
                size="sm"
              />
            </View>
          </View>
          {/* {titleElement} */}
          <HighlightedText
            exactMatch
            color={colors.primary.blueShadesBlue_4}
            colorVariant="h4"
            coloredWords={['2 compliments']}
            style={styles.text}
            text={'Premium users get up to 2 compliments per week'}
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
          <PlanChip />
          <View style={{ marginHorizontal: dimensions[5] }}>
            <PrimaryButton
              isDisabled={loading || selectedBasePlan?.isDisabled}
              isLoading={loading}
              label={buttonLabel.split(' ').slice(0, -2).join(' ')}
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

const PlanChip = () => {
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
        coloredWords={['10x more']}
        style={{ flex: 1 }}
        text={'Premium users are 10x more likely to get matches'}
        variant="b2-m"
      />
      {/* <StyledText style={{ flex: 1 }} variant="b2-m">
        Premium users are{' '}
        <StyledText
          style={{ color: colors.primary.blueShadesBlue_4 }}
          variant="b2-m"
        >
          10x more
        </StyledText>{' '}
        likely to get matches
      </StyledText> */}
    </View>
  );
};
