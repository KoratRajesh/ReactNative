import { BaseButton, Show, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { useFeatureValue } from '@growthbook/growthbook-react';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useFetchOfferProducts,
  useFetchProducts,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useNavigation } from '@react-navigation/native';
import type { Baseplan, SKU } from '@types';
import { OfferVisibleOn } from '@types';
import AnimatedLottieView from 'lottie-react-native';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Dimensions,
  Image,
  Modal,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import { getProducts, IapIosSk2 } from 'react-native-iap';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useOfferUtils from '../hooks/useOfferUtils/useOfferUtils';
import usePurchaseHandler from '../hooks/usePurchaseHandler';
import {
  getMetricsFromLabel,
  getPurchaseButtonLabel,
  getUniqueSkus,
} from './Pricing/../../utils';
import {
  PaymentPendingModal,
  PaymentSuccessModal,
  PopularChip,
  PriceCard,
} from './Pricing/components';

const WINDOW_WIDTH = Dimensions.get('window').width;

const Offersnew = () => {
  const successLottieRef = useRef<AnimatedLottieView>(null);
  const { data: hasPremium } = useFetchAvailableItems({
    select: (data) => data.hasPremium,
  })
  const pendingLottieRef = useRef<AnimatedLottieView>(null);
  const { data, refetch: refetchProducts } = useFetchProducts({});
  const { data: offerProducts, refetch: refetchOfferProducts } =
    useFetchOfferProducts({});
  const { data: initData, refetch: refetchInitData } = useFetchInitData({
    select: (data) => ({
      purchaseScreenOffersMap: data.purchaseScreenOffersMap,
    }),
  });

  // Add useOfferUtils hook for proper offer handling
  const { getSubscriptionOfferBaseplans, offerSignatures } = useOfferUtils({
    parentScreen: OfferVisibleOn.PURCHASE_SCREEN,
  });

  const offerLifetime = offerProducts?.data['SUBSCRIPTION']?.find(
    (item) => item.type === 'CONSUMABLE'
  );
  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
  const [successModalVisivle, setSuccessModalVisivle] = useState(false);
  const closeSuccessModal = useCallback(
    () => setSuccessModalVisivle(false),
    []
  );

  const [imageDimensions, setImageDimensions] = useState<{
    width: number;
    height: number;
    aspectRatio: number;
  } | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<Baseplan | null>(null);
  const [buttonLabel, setButtonLabel] = useState('');
  const navigation = useNavigation();
  const { top } = useSafeAreaInsets();
  const discount =
    (initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.discount || 10) + '%';
  const userType = useFeatureValue('subscription-offers', 0);

  // Purchase flow states
  const [loading, setLoading] = useState(false);
  const purchaseTrackerRef = useRef(false);

  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);

  const subscriptionPlans = useMemo(() => {
    // Use getSubscriptionOfferBaseplans instead of raw data
    const offerBaseplans = getSubscriptionOfferBaseplans('SUBSCRIPTION');
    if (offerBaseplans.length > 0) {
      return offerBaseplans;
    }

    // Fallback to normal plans if no offers
    if (!data?.data?.SUBSCRIPTION) return [];
    const subscriptionSkus: SKU[] = data.data.SUBSCRIPTION;
    return subscriptionSkus
      .flatMap((sku) => sku.baseplans)
      .sort((a, b) => a.price - b.price)
      .filter((item) => item.validityType !== 'LIFETIME')
      .concat(offerLifetime?.baseplans || []);
  }, [data, offerLifetime, getSubscriptionOfferBaseplans]);
  const groupType = useMemo(() => {
    return data?.data?.SUBSCRIPTION?.[0]?.groupType || 'SUBSCRIPTION';
  }, [data]);

  const logOfferScreenEvents = useCallback(
    (eventName: string, properties?: Record<string, string | number>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PurchaseOptionsScreen,
        eventName,
        properties: properties
          ? {
            ...properties,
            source: 'Offersnew Screen',
          }
          : {
            source: 'Offersnew Screen',
          },
      });
    },
    []
  );
  const openSuccessModal = useCallback(() => setSuccessModalVisivle(true), []);
  const onSuccess = useCallback(() => {
    stopLoading();
    const { validityCount, validityType } = getMetricsFromLabel(buttonLabel);
    purchaseTrackerRef.current = true;
    AnalyticsManager.logEvent({
      eventType: EventEnum.PaymentSuccessPopup,
      eventName: 'Appeared',
      properties: {
        validityCount,
        validityType,
        groupType: groupType,
      },
    });
    openSuccessModal();
  }, [buttonLabel, groupType, stopLoading, openSuccessModal]);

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
  const checkIfEligibleForIntroOffer = useCallback(
    async (skuId: string) => {
      if (Platform.OS !== 'ios') return true;
      const sku = data?.data?.SUBSCRIPTION?.find((sku) => sku.skuId === skuId);
      if (!sku || !sku.subscriptionGroupIdentifier) return true;
      const isEligible = await IapIosSk2.isEligibleForIntroOffer(
        sku.subscriptionGroupIdentifier
      );
      return isEligible;
    },
    [data]
  );

  const { initiateSubscription, initiatePurchase } = usePurchaseHandler(
    {
      baseplanId: selectedPlan?.id || '',
      skuId: selectedPlan?.skuId || '',
      skuType: 'SUBSCRIPTION',
    },
    'offer',
    onSuccess,
    onError
  );

  useEffect(() => {
    Image.getSize(
      initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.imageUrl || '',
      (width, height) => {
        setImageDimensions({ width, height, aspectRatio: height / width });
      },
      () => {
        setImageDimensions({
          width: WINDOW_WIDTH,
          height: 300,
          aspectRatio: 1,
        });
      }
    );
  }, [initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.imageUrl]);

  // Add the critical useEffect for fetching SKUs - this is what's missing!
  useEffect(() => {
    if (offerProducts) {
      const uniqueSkus = getUniqueSkus(offerProducts.data);
      getProducts({ skus: uniqueSkus.consumable });
      AnalyticsManager.logEvent({
        eventType: EventEnum.PurchaseOfferScreen,
        eventName: 'Appeared',
        properties: {
          group_type: 'SUBSCRIPTION',
          source: 'Offersnew Screen',
        },
      });
    }
  }, [offerProducts]); // Remove getProducts from dependencies since it's a stable function

  useEffect(() => {
    if (subscriptionPlans.length > 0 && !selectedPlan) {
      const plan = userType == 1 ? subscriptionPlans[0] : subscriptionPlans[1];
      setSelectedPlan(plan);
      const { label } = getPurchaseButtonLabel(
        plan,
        false,
        groupType,
        plan?.offers?.[0]?.price
      );
      setButtonLabel(label);
    }
  }, [subscriptionPlans, selectedPlan, groupType, userType]);
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PremiumOfferScreen,
      eventName: 'Screen Opened',
      properties: {
        "offer_type": "weekly",
        "variant": userType == 0 ? "all subscriptions" : "weekly only",
        "source": "Weekly Premium Offer Screen"
      }
    });
  }, [userType]);
  const onSelectPlan = useCallback(
    (plan: Baseplan) => {
      setSelectedPlan(plan);
      const { label } = getPurchaseButtonLabel(
        plan,
        false,
        groupType,
        plan?.offers?.[0]?.price
      );
      setButtonLabel(label);
      AnalyticsManager.logEvent({
        eventType: EventEnum.PremiumOfferScreen,
        eventName: 'Option Selected',
        properties: {
          "offer_type": "weekly",
          "variant": userType == 0 ? "all subscriptions" : "weekly only",
          "source": "Weekly Premium Offer Screen",
          "option": plan.validityType
        }
      });
    },
    [groupType, userType]
  );

  const onPressPurchase = useCallback(async () => {
    if (!selectedPlan) return;
    const offerId = selectedPlan?.selectedOfferId;

    AnalyticsManager.logEvent({
      eventType: EventEnum.PremiumOfferScreen,
      eventName: 'Buy Button',
      properties: {
        "offer_type": "weekly",
        "variant": userType == 0 ? "all subscriptions" : "weekly only",
        "option_selected": selectedPlan.validityType,
        "source": "Weekly Premium Offer Screen"
      }
    });

    startLoading();

    const isEligible = await checkIfEligibleForIntroOffer(selectedPlan?.skuId);
    // Use proper iOS offer signatures from useOfferUtils
    const iosOfferDetails =
      Platform.OS === 'ios' && offerSignatures && offerId
        ? offerSignatures[offerId]
        : undefined;

    const currentPlan = selectedPlan;
    console.log('>>currentPlan', currentPlan, offerId);
    if (currentPlan?.validityType !== 'LIFETIME') {
      initiateSubscription(
        currentPlan?.skuId,
        currentPlan?.id,
        offerId,
        isEligible ? undefined : iosOfferDetails
      );
    } else {
      initiatePurchase(currentPlan?.skuId);
    }
  }, [
    selectedPlan,
    buttonLabel,
    groupType,
    logOfferScreenEvents,
    startLoading,
    checkIfEligibleForIntroOffer,
    initiateSubscription,
    initiatePurchase,
    offerSignatures, // Add to dependencies
  ]);

  const onSuccessAnimationFinish = () => {
    closeSuccessModal();
    setTimeout(() => {
      navigation.canGoBack() && navigation.goBack();
    }, 200);
  };
  const renderedPlans = subscriptionPlans.map((item) => {
    const isItemSelected = selectedPlan?.id === item.id;
    return (
      <View key={item.id}>
        <PriceCard
          flow="pricing"
          groupType={groupType}
          isSelected={isItemSelected}
          offerTextComponent={null}
          plan={item}
          type={'SUBSCRIPTION'}
          discountPercentage={
            item?.offers && item.offers.length > 0
              ? item.offers[0]?.discountPercentage
              : 0
          }
          isOfferActive={
            initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.isOfferActive ? !hasPremium : false
          }
          setButtonLabel={(plan) => {
            onSelectPlan(plan);
          }}
        />
        <Show when={item.isPopular}>
          <View style={{ alignSelf: 'center', position: 'absolute', top: -6 }}>
            <PopularChip />
          </View>
        </Show>
      </View>
    );
  });
  const offerEndTime = useMemo(() => {
    return (
      new Date(
        initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.offerValidityDate || ''
      )?.getTime() || 0
    );
  }, [initData]);
  const invalidateProducts = useCallback(() => {
    refetchProducts();
    refetchOfferProducts();
    refetchInitData()
    navigation.canGoBack() && navigation.goBack();
  }, [refetchProducts, refetchOfferProducts, navigation, refetchInitData]);
  return (
    <View style={{ flex: 1, backgroundColor: colors.background.arcticBlue }}>
      <TouchableOpacity
        hitSlop={16}
        style={{ position: 'absolute', top, left: dimensions[6], zIndex: 1 }}
        onPress={() => navigation.goBack()}
      >
        <Image
          source={require('@assets/images/common/circular-cross.png')}
          style={{ width: 32, height: 32 }}
        />
      </TouchableOpacity>
      <FastImage
        resizeMode="contain"
        source={{
          uri:
            initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.imageUrl || '',
        }}
        style={{
          width: WINDOW_WIDTH,
          height: WINDOW_WIDTH * (imageDimensions?.aspectRatio || 0),
        }}
      />
      <View
        style={{
          width: WINDOW_WIDTH,
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: -dimensions[6],
          zIndex: 1
        }}
      >
        <View
          style={{
            paddingHorizontal: dimensions[4],
            paddingVertical: dimensions[2],
            backgroundColor: colors.common.black,
            borderWidth: 2,
            borderColor: colors.divider.dividerBlueDiv,
            borderRadius: borderRadii.full,
          }}
        >
          <StyledText
            style={{ color: colors.background.tidalGreen }}
            variant="h3"
          >
            {userType == 0
              ? `${discount} discount`
              : `${discount} off premium`}
          </StyledText>
        </View>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: dimensions[10] }}>

        {userType == 0 ? (
          <View style={{ flex: 1, marginTop: dimensions[6] }}>
            <View style={{ width: '100%', paddingHorizontal: dimensions[6] }}>
              <StyledText style={{ textAlign: 'center' }} variant="h3">
                This is{' '}
                <StyledText
                  style={{ color: colors.primary.blueShadesBlue_4 }}
                  variant="h3"
                >
                  JUST
                </StyledText>{' '}
                for you!
              </StyledText>
              <View style={{ height: dimensions[2] }} />
              <StyledText
                style={{ color: colors.typography.onyx, textAlign: 'center' }}
                variant="b1-m"
              >
                A special offer to find your Special Someone!
              </StyledText>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: dimensions[5],
                paddingTop: dimensions[8],
                gap: dimensions[4],
              }}
            >
              {renderedPlans}
            </ScrollView>
            <View style={{ width: '100%', marginTop: dimensions[6], marginBottom: dimensions[4] }}>
              <StyledText
                variant="b1"
                style={{
                  color: colors.typography.blueDisabled_2,
                  textAlign: 'center',
                }}
              >
                PREMIUM INCLUDES
              </StyledText>
            </View>
            <View
              style={{
                width: '100%',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: dimensions[2],
              }}
            >
              <View
                style={{
                  flex: 1,
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Image
                  source={require('@assets/images/common/supervibes-blank.png')}
                  style={{
                    marginBottom: dimensions[1],
                    width: dimensions[6],
                    height: dimensions[6],
                  }}
                />
                <StyledText style={{ textAlign: 'center' }} variant="b2-m">
                  5 Supervibes / week
                </StyledText>
              </View>
              <View
                style={{
                  height: '100%',
                  backgroundColor: colors.divider.dividerBlueDiv,
                  width: 1,
                }}
              />
              <View
                style={{
                  flex: 1,
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Image
                  source={require('@assets/images/common/complement-blank.png')}
                  style={{
                    marginBottom: dimensions[1],
                    width: dimensions[6],
                    height: dimensions[6],
                  }}
                />
                <StyledText style={{ textAlign: 'center' }} variant="b2-m">
                  2 Compliments/ week
                </StyledText>
              </View>
              <View
                style={{
                  height: '100%',
                  backgroundColor: colors.divider.dividerBlueDiv,
                  width: 1,
                }}
              />
              <View
                style={{
                  flex: 1,
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Image
                  source={require('@assets/images/common/profile-reads-blank.png')}
                  style={{
                    marginBottom: dimensions[1],
                    width: dimensions[6],
                    height: dimensions[6],
                  }}
                />
                <StyledText style={{ textAlign: 'center' }} variant="b2-m">
                  2x profiles everyday
                </StyledText>
              </View>
            </View>
          </View>
        ) : (
          <View
            style={{
              flex: 1,
              marginTop: dimensions[6],
              paddingHorizontal: dimensions[5],
              paddingVertical: dimensions[6],
              alignItems: 'flex-start',
            }}
          >
            <StyledText variant="h2">
              Got plans this Saturday? If not, it’s time to make them!
            </StyledText>
            <View style={{ height: dimensions[5] }} />
            <StyledText
              style={{ color: colors.typography.onyx }}
              variant="b1-m"
            >
              Be seen more and find matches faster, with Premium
            </StyledText>
            <View style={{ height: dimensions[6] }} />
            <View
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
              }}
            >
              <Image
                source={require('@assets/images/common/supervibes-blank.png')}
                style={{
                  marginRight: dimensions[2],
                  width: dimensions[6],
                  height: dimensions[6],
                }}
              />
              <StyledText style={{ textAlign: 'center' }} variant="b1-m">
                <StyledText
                  variant="b2-m"
                  style={{
                    textAlign: 'center',
                    color: colors.primary.blueShadesBlue_4,
                  }}
                >
                  {' '}
                  5
                </StyledText>{' '}
                Supervibes / week
              </StyledText>
            </View>
            <View
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                marginTop: dimensions[5],
              }}
            >
              <Image
                source={require('@assets/images/common/complement-blank.png')}
                style={{
                  marginRight: dimensions[2],
                  width: dimensions[6],
                  height: dimensions[6],
                }}
              />
              <StyledText style={{ textAlign: 'center' }} variant="b1-m">
                <StyledText
                  variant="b2-m"
                  style={{
                    textAlign: 'center',
                    color: colors.primary.blueShadesBlue_4,
                  }}
                >
                  {' '}
                  2
                </StyledText>{' '}
                Compliments / week
              </StyledText>
            </View>
            <View
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                marginTop: dimensions[5],
              }}
            >
              <Image
                source={require('@assets/images/common/profile-reads-blank.png')}
                style={{
                  marginRight: dimensions[2],
                  width: dimensions[6],
                  height: dimensions[6],
                }}
              />
              <StyledText style={{ textAlign: 'center' }} variant="b1-m">
                <StyledText
                  variant="b2-m"
                  style={{
                    textAlign: 'center',
                    color: colors.primary.blueShadesBlue_4,
                  }}
                >
                  {' '}
                  2x{' '}
                </StyledText>{' '}
                profiles everyday
              </StyledText>
            </View>
          </View>
        )}
      </ScrollView>
      <View
        style={{
          backgroundColor: colors.common.white,
          borderTopColor: colors.monoVariants.chillGrey_2,
          borderTopWidth: 1.2,
          gap: 12,
          paddingBottom: dimensions[8],
          paddingHorizontal: dimensions[3],
          paddingTop: dimensions[3],
        }}
      >
        {userType == 1 && (
          <StyledText
            variant="b2-m"
            style={{
              textAlign: 'center',
              color: colors.typography.blueDisabled,
              textDecorationLine: 'line-through',
            }}
          >{`Normal price ₹${selectedPlan?.priceBeforeDiscount}`}</StyledText>
        )}
        <BaseButton
          icon={null}
          isDisabled={selectedPlan?.isDisabled || loading}
          isLoading={loading}
          label={buttonLabel}
          onPress={onPressPurchase}
        />
        {offerEndTime > Date.now() && (
          <Timer
            timeInMs={offerEndTime - Date.now()}
            onTimeEnd={invalidateProducts}
          />
        )}
      </View>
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
    </View>
  );
};

export default Offersnew;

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
