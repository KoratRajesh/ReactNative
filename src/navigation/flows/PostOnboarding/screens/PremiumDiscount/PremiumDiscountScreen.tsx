import { Modal, Platform, Pressable, View } from 'react-native';

import {
  BaseButton,
  Chip,
  Divider,
  OutlinedText,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useFetchOfferProducts,
  useFetchProducts,
  useOfferLimitMutation,
  useOfferSignatureMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { Baseplan } from '@types';
import AnimatedLottieView from 'lottie-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import FastImage from 'react-native-fast-image';
import { usePurchaseHandler } from '../Monetization/hooks';
import {
  getPurchaseButtonLabel,
  getUniqueSkus,
  sortPlansByPopularity,
} from '../Monetization/screens/Pricing/utils';
import { PlanSection } from './components';
import styles from './styles';
import { Props } from './types';
import transformOfferbaseplan from './utils';
import {
  PaymentErrorModal,
  PaymentPendingModal,
  PaymentSuccessModal,
} from '../Monetization/screens/Pricing/components';
import { LoaderModal } from '../Home/components';
import { OfferSignatureResponse } from '@api/v1/iap/types';
import { getProducts } from 'react-native-iap';

const PremiumDiscountScreen = ({ navigation, route }: Props) => {
  const { data } = useFetchProducts();
  const { data: offerProducts } = useFetchOfferProducts({});
  const { mutateAsync } = useOfferSignatureMutation({});
  const { data: userUuid = '' } = useUserDetailsQuery({
    select: (data) => data.userUuid,
  });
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

  const [selectedBasePlan, setSelectedBasePlan] = useState<Baseplan>();
  const [buttonLabel, setButtonLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);

  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
  const [errorModalVisivle, setErrorModalVisivle] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [errorCode, setErrorCode] = useState<string>();

  const [offerSignatures, setOfferSignatures] =
    useState<OfferSignatureResponse['data']['signatureDetails']>();

  const [successModalVisivle, setSuccessModalVisivle] = useState(false);
  const openSuccessModal = useCallback(() => setSuccessModalVisivle(true), []);
  const closeSuccessModal = useCallback(
    () => setSuccessModalVisivle(false),
    []
  );

  const titleElement = useMemo(() => {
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
  }, [route.params.groupType]);

  const baseplans: Baseplan[] = useMemo(() => {
    const parentScreen = route.params.fromScreen;
    if (!data || !offerProducts) return [];
    const skus = sortPlansByPopularity(data.data['SUBSCRIPTION']);
    const offerSkus = sortPlansByPopularity(offerProducts.data['SUBSCRIPTION']);
    const baseplans: Baseplan[] = [];

    const setPopularPlan = (plan: Baseplan) => {
      setSelectedBasePlan(plan);
      const { label } = getPurchaseButtonLabel(plan, false, 'SUBSCRIPTION');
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
  }, [data, offerProducts, route.params.fromScreen]);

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
        eventType: EventEnum.PremiumOfferScreen,
        eventName,
        properties: properties ?? undefined,
      });
    },
    []
  );

  const getMetricsFromLabel = useCallback((label: string) => {
    const metrics = label.split(' ');
    if (metrics[1] == 'Lifetime') {
      return { validityCount: 10000, validityType: 'Lifetime' };
    } else {
      return { validityCount: parseInt(metrics[1]), validityType: metrics[2] };
    }
  }, []);

  const onClickPlan = useCallback(
    (plan: Baseplan, label: string) => {
      const { validityCount, validityType } = getMetricsFromLabel(label);
      setSelectedBasePlan(plan);
      setButtonLabel(label);
      logPurchaseScreenEvents('Option Selected', {
        validityCount,
        validityType,
        groupType: 'SUBSCRIPTION',
        product_sku_id: plan.skuId,
        base_pkan_identifier: plan.id,
      });
    },
    [getMetricsFromLabel, logPurchaseScreenEvents]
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
    if (offerProducts) {
      const uniqueSkus = getUniqueSkus(offerProducts.data);
      getProducts({ skus: uniqueSkus.consumable });
    }
  }, [offerProducts]);

  const { initiatePurchase, initiateSubscription } = usePurchaseHandler(
    {
      baseplanId: selectedBasePlan?.id ?? '',
      skuId: selectedBasePlan?.skuId ?? '',
      skuType: 'SUBSCRIPTION',
    },
    'premium-discount',
    onSuccess,
    onError
  );
  const onPressPurchase = useCallback(() => {
    const { validityCount, validityType } = getMetricsFromLabel(buttonLabel);
    const skuId = selectedBasePlan?.skuId ?? '';
    const basePlanId = selectedBasePlan?.id ?? '';
    const offerId = selectedBasePlan?.selectedOfferId ?? '';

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
    getMetricsFromLabel,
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
      });

      if (Platform.OS === 'ios') {
        fetchOffers();
      }
    }
  }, [fetchOffers, markOfferLimit]);

  return (
    <Pressable style={styles.wrapper} onPress={navigateToPrevScreen}>
      <Pressable style={styles.innerWrapper}>
        <View style={styles.topWrapper}>
          <OutlinedText style={styles.title}>Schmooze Premium</OutlinedText>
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
          {titleElement}
        </View>
        <Divider color={colors.divider.dividerWhiteDiv} />
        <View style={styles.bottomWrapper}>
          <View style={styles.priceWrapper}>
            <StyledText style={styles.priceTitle}>
              Select subscription
            </StyledText>
            <PlanSection
              baseplans={baseplans}
              selectedPlan={selectedBasePlan}
              onClickPlan={onClickPlan}
            />
          </View>
          <PlanChip />
          <View style={{ marginHorizontal: dimensions[5] }}>
            <BaseButton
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
      <StyledText style={{ flex: 1 }} variant="b2-m">
        Premium users are{' '}
        <StyledText
          style={{ color: colors.primary.blueShadesBlue_4 }}
          variant="b2-m"
        >
          10x more
        </StyledText>{' '}
        likely to get matches
      </StyledText>
    </View>
  );
};
