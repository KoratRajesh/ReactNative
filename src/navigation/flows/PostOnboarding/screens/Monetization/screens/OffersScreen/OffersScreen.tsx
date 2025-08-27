import { AnalyticsManager, EventEnum } from '@managers';
import {
  CrossIcon,
  PrimaryButton,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { Modal, Pressable, View } from 'react-native';
import {
  PaymentPendingModal,
  PaymentSuccessModal,
} from '../Pricing/components';
import { colors, dimensions } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFetchFlowProducts, useFetchInitData } from '@hooks';

import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { OfferingInfoProps, PriceCardInfoProps, Props } from './types';
import { usePurchaseHandler } from '../../hooks';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import {
  FlowScreenProductsResponse,
  ProductDetails,
} from '@api/v1/products/types';
import React from 'react';

const metaData = {
  SUPERLIKE: {
    title: '5 Supervibes\n/ week',
    source: require('@assets/images/monetization/supervibes_black.webp'),
  },
  COMPLIMENT: {
    title: '2 Compliments\n/ week',
    source: require('@assets/images/monetization/compliments_black.webp'),
  },
  // TWO_X_MEMES: {
  //   title: '2x profiles\neveryday',
  //   source: require('@assets/images/monetization/profiles_black.webp'),
  // },
};

const OffersScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };

  const { data: initData } = useFetchInitData();
  const pendingLottieRef = useRef<AnimatedLottieView>(null);
  const successLottieRef = useRef<AnimatedLottieView>(null);

  // const { data: productsData } = useFetchProducts();
  const { data: products } = useFetchFlowProducts({
    flowName: ProductFlow.WelcomeOffer,
  });
  const purchaseProducts: FlowScreenProductsResponse | null = useMemo(() => {
    const flowData = products?.data?.flowDetails;
    if (!flowData) return null;
    const flowDetails = flowData[ProductFlow.WelcomeOffer];
    return flowDetails?.[0] ?? null;
  }, [products?.data]);

  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
  const [successModalVisivle, setSuccessModalVisivle] = useState(false);
  const closeSuccessModal = useCallback(
    () => setSuccessModalVisivle(false),
    []
  );
  const [loading, setLoading] = useState(false);
  const purchaseTrackerRef = useRef(false);

  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);
  const openSuccessModal = useCallback(() => setSuccessModalVisivle(true), []);
  // const weeklyProduct = useMemo(() => {
  //   return productsData?.data.SUBSCRIPTION?.find(
  //     (product) =>
  //       product.skuId ===
  //       initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.singleOfferScreenMeta
  //         ?.productSkuId
  //   )
  //     ?.baseplans.find(
  //       (baseplan) =>
  //         baseplan.id ===
  //         initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.singleOfferScreenMeta
  //           ?.basePlanIdentifier
  //     )
  //     ?.offers?.find(
  //       (offer) =>
  //         offer.id ===
  //         initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.singleOfferScreenMeta
  //           ?.offerIdentifier
  //     );
  // }, [productsData, initData]);

  const onSuccess = useCallback(() => {
    stopLoading();

    purchaseTrackerRef.current = true;
    AnalyticsManager.logEvent({
      eventType: EventEnum.PaymentSuccessPopup,
      eventName: 'Appeared',
      properties: {
        validityCount: 1,
        validityType: 'WEEKLY',
        groupType: 'SUBSCRIPTION',
      },
    });
    openSuccessModal();
  }, [openSuccessModal, stopLoading]);

  const onError = useCallback(
    (error: string, pending: boolean) => {
      if (error) {
        stopLoading();
        if (pending) {
          setPendingModalVisivle(true);
        }
      }
    },
    [stopLoading]
  );
  const { initiateSubscription } = usePurchaseHandler(
    {
      baseplanId:
        initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.singleOfferScreenMeta
          ?.basePlanIdentifier || '',
      skuId:
        initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.singleOfferScreenMeta
          ?.productSkuId || '',
      skuType: 'SUBSCRIPTION',
    },
    'offer',
    onSuccess,
    onError
  );

  const offerEndTime = useMemo(() => {
    return (
      new Date(
        initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.offerValidityDate || ''
      )?.getTime() || 0
    );
  }, [initData]);

  const onSuccessAnimationFinish = () => {
    closeSuccessModal();
    setTimeout(() => {
      navigation.canGoBack() && navigation.goBack();
    }, 200);
  };

  const onPressBuyButton = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PremiumOfferScreen,
      eventName: 'Buy Button',
      properties: {
        source: 'Weekend Offer Screen',
      },
    });
    startLoading();
    await initiateSubscription(
      initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.singleOfferScreenMeta
        ?.productSkuId || '',
      initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.singleOfferScreenMeta
        ?.basePlanIdentifier || '',
      initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.singleOfferScreenMeta
        ?.offerIdentifier || ''
    );
  };

  const onPressClose = () => {
    navigation.goBack();
  };

  const onTimeEnd = () => {
    //
  };

  // const [selectedPlan, setSelectedPlan] = useState<
  //   'Week' | 'Month' | 'Lifetime'
  // >('Week');

  const offPercentage = `${
    initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.discount || 10
  }% OFF`;

  const offerExpiryPosition =
    purchaseProducts?.templateDetails.otherMeta.offerExpiryPosition ?? '';
  const showOfferExpires = true;

  const [selectedBasePlan, setSelectedBasePlan] = useState<ProductDetails>();
  // const startPurchase = useCallback(async (plan: ProductDetails) => {
  // AnalyticsManager.logEvent({
  //   eventType: EventEnum.AIGiftOptionBottomSheet,
  //   eventName: 'Purchase option selected',
  //   properties: {
  //     ai_gift_option: plan.basePlanIdentifier,
  //     type_of_chat: currentPersona,
  //     source: 'AI chatbot',
  //   },
  // });
  // onPurchaseStart();
  // setCurrentPlan(plan);
  // setTimeout(() => {
  //   initiatePurchase(plan.productSkuId);
  // }, 100);
  // }, []);

  const validateCount = (count: string) => {
    return count === 'inf' ? '\u221E' : count;
  };

  const renderedProducts = purchaseProducts?.productDetails?.map((plan) => {
    return (
      <PriceInfoCard
        key={plan.basePlanIdentifier}
        duration={plan.label}
        offerPrice={plan.price}
        originalPrice={plan.priceBeforeDiscount}
        title={validateCount(plan.labelCount)}
        isSelected={
          selectedBasePlan?.basePlanIdentifier === plan.basePlanIdentifier
        }
        onPressCard={() => {
          setSelectedBasePlan(plan);
        }}
      />
    );
  });

  return (
    <ScreenFrame screenName="OffersScreen">
      <View style={styles.wrapper}>
        <View style={styles.headerWrapper}>
          <FastImage
            resizeMode="cover"
            source={require('@images/monetization/offers-banner.webp')}
            style={styles.image}
          />
          <View style={[styles.headerInside, wrapperStyle]}>
            <View style={styles.headerTitle}>
              <StyledText style={styles.welcomeOffer}>WELCOME OFFER</StyledText>
              <Pressable style={styles.crossIcon} onPress={onPressClose}>
                <CrossIcon color={colors.common.white} size={16} />
              </Pressable>
            </View>
          </View>
          <LinearGradient
            colors={['#0505050D', '#0505059E', '#050505CC', '#050505']}
            end={{ x: 0.5, y: 1 }}
            locations={[0, 0.2, 0.3, 1]}
            start={{ x: 0.5, y: 0 }}
            style={styles.gradientOverlay}
          >
            <FastImage
              source={require('@images/common/golden-crown.webp')}
              style={styles.crown}
            />
            <StyledText style={styles.offText} variant="h-xxl">
              {offPercentage}
            </StyledText>
            <StyledText style={styles.premiumText} variant="h-xxl">
              Premium
            </StyledText>
            <Show when={showOfferExpires}>
              <LinearGradient
                colors={['#FFFFFF00', '#FFFFFF4D', '#FFFFFF4D', '#FFFFFF00']}
                end={{ x: 1, y: 0.5 }}
                start={{ x: 0, y: 0.5 }}
                style={styles.gradient}
              >
                <StyledText style={{ color: colors.common.white }}>
                  ⌛️ Offer expires in 05:29:14 Hrs
                </StyledText>
                {/* <Show when={offerExpiryPosition === 'TOP'}>
                  <OfferCountdown />
                </Show> */}
              </LinearGradient>
            </Show>
          </LinearGradient>
        </View>
        <View style={styles.bottomContainer}>
          <View style={styles.offerings}>
            <OfferingInfo type="SUPERLIKE" />
            <View style={styles.divider} />
            <OfferingInfo type="COMPLIMENT" />
            {/* <View style={styles.divider} />
            <OfferingInfo type="TWO_X_MEMES" /> */}
          </View>
          <View style={styles.plansWrap}>
            {renderedProducts}
            {/* <PriceInfoCard
              duration="Week"
              isSelected={selectedPlan === 'Week'}
              offerPrice={99}
              originalPrice={125}
              title="1"
              onPressCard={() => {
                setSelectedPlan('Week');
              }}
            />
            <PriceInfoCard
              duration="Month"
              isSelected={selectedPlan === 'Month'}
              offerPrice={299}
              originalPrice={375}
              title="1"
              onPressCard={() => {
                setSelectedPlan('Month');
              }}
            />
            <PriceInfoCard
              duration="Lifetime"
              isSelected={selectedPlan === 'Lifetime'}
              offerPrice={999}
              originalPrice={1250}
              title="∞"
              onPressCard={() => {
                setSelectedPlan('Lifetime');
              }}
            /> */}
          </View>
          <View style={styles.buttonWrap}>
            <PrimaryButton
              isLoading={loading}
              // label={`Upgrade for ₹${weeklyProduct?.price} per week`}
              label={`Upgrade for `}
              icon={
                <FastImage
                  source={require('@images/monetization/crown-white.webp')}
                  style={styles.crownIcon}
                />
              }
              onPress={onPressBuyButton}
            />
            <View style={styles.originalPriceWrapper}>
              <StyledText style={styles.originalPriceTitle} variant="c1-m">
                Original price ₹
                <StyledText style={styles.originalPricePrice} variant="c1-m">
                  {/* {weeklyProduct?.priceBeforeDiscount} */}
                  {'10'}
                </StyledText>
              </StyledText>
            </View>
          </View>
          <Show when={offerExpiryPosition !== 'TOP'}>
            <Timer
              color={colors.common.white}
              timeInMs={offerEndTime - Date.now()}
              onTimeEnd={onTimeEnd}
            />
          </Show>
        </View>
      </View>
      {/* Modals */}
      <PaymentPendingModal
        ref={pendingLottieRef}
        isModalVisible={pendingModalVisivle}
        onShow={() => pendingLottieRef.current?.play()}
        onClose={() => {
          setPendingModalVisivle(false);
        }}
      />
      <Modal
        statusBarTranslucent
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
    </ScreenFrame>
  );
};

const OfferingInfo = ({ type }: OfferingInfoProps) => {
  return (
    <View style={styles.offeringInfoWrap}>
      <FastImage source={metaData[type].source} style={styles.offeringIcon} />
      <StyledText style={styles.offeringTitle} variant="c1-m">
        {metaData[type].title}
      </StyledText>
    </View>
  );
};

const PriceInfoCard = ({
  title,
  duration,
  isSelected,
  offerPrice,
  originalPrice,
  onPressCard,
}: PriceCardInfoProps) => {
  return (
    <Pressable
      style={[styles.planCardWrap, isSelected && styles.planCardSelected]}
      onPress={onPressCard}
    >
      <View>
        <StyledText style={styles.whiteText} variant="h2">
          {title}
        </StyledText>
        <StyledText style={styles.offeringTitle} variant="b2-m">
          {duration}
        </StyledText>
      </View>
      <View>
        <StyledText style={styles.whiteText} variant="h2">
          {`₹${offerPrice}`}
        </StyledText>
        <StyledText style={styles.priceCardOriginalPrice} variant="b2-m">
          {`₹${originalPrice}`}
        </StyledText>
      </View>
    </Pressable>
  );
};

export default OffersScreen;

export const Timer = React.memo(
  ({
    timeInMs,
    onTimeEnd,
    color,
    prefix,
  }: {
    timeInMs: number;
    onTimeEnd: () => void;
    color?: string;
    prefix?: string;
  }) => {
    const [remainingTime, setRemainingTime] = useState(timeInMs);
    useEffect(() => {
      setRemainingTime(timeInMs);
    }, [timeInMs]);

    useEffect(() => {
      const interval = setInterval(() => {
        setRemainingTime((prev) => {
          const newTime = prev - 1000;
          if (newTime <= 0) {
            onTimeEnd && onTimeEnd();
            return 0;
          }
          return newTime;
        });
      }, 1000);

      return () => clearInterval(interval);
    }, [onTimeEnd]);

    const time = useMemo(() => {
      const hours = Math.floor(remainingTime / 3600000);
      const minutes = Math.floor((remainingTime % 3600000) / 60000);
      const seconds = Math.floor((remainingTime % 60000) / 1000);
      return { hours, minutes, seconds };
    }, [remainingTime]);

    const formatTime = (value: number) => value.toString().padStart(2, '0');

    return (
      <StyledText
        style={{ color: color || colors.typography.onyx, textAlign: 'center' }}
        variant="c1"
      >
        {prefix || '⏳ Offer ends in '}
        {formatTime(time.hours)}:{formatTime(time.minutes)}:
        {formatTime(time.seconds)} Hrs
      </StyledText>
    );
  }
);
