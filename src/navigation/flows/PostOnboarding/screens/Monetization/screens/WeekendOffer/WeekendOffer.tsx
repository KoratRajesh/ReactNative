import { AnalyticsManager, EventEnum } from '@managers';
import { CrossIcon, PrimaryButton, StyledText } from '@components';
import { Dimensions, Modal, Pressable, StyleSheet, View } from 'react-native';
import {
  PaymentPendingModal,
  PaymentSuccessModal,
} from '../Pricing/components';
import { colors, dimensions } from '@foundation';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useFetchInitData, useFetchProducts } from '@hooks';

import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Props } from './types';
import { Timer } from '../Offersnew';
import { usePurchaseHandler } from '../../hooks';

const DIVIDER_COLOR = '#5C616685';

const WeekendOffer = ({ navigation }: Props) => {
  const { data: initData } = useFetchInitData({
    select: (data) => ({
      purchaseScreenOffersMap: data.purchaseScreenOffersMap,
    }),
  });
  const pendingLottieRef = useRef<AnimatedLottieView>(null);
  const successLottieRef = useRef<AnimatedLottieView>(null);

  const { data: productsData } = useFetchProducts();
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
  const weeklyProduct = useMemo(() => {
    return productsData?.data.SUBSCRIPTION?.find(
      (product) =>
        product.skuId ===
        initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.singleOfferScreenMeta
          ?.productSkuId
    )
      ?.baseplans.find(
        (baseplan) =>
          baseplan.id ===
          initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.singleOfferScreenMeta
            ?.basePlanIdentifier
      )
      ?.offers?.find(
        (offer) =>
          offer.id ===
          initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.singleOfferScreenMeta
            ?.offerIdentifier
      );
  }, [productsData, initData]);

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
  return (
    <View style={styles.container}>
      <FastImage
        resizeMode="cover"
        source={require('@images/monetization/weekend-offer-banner.webp')}
        style={styles.image}
      />
      <LinearGradient
        colors={['#0505050D', '#0505059E', '#050505CC', '#050505']}
        end={{ x: 0.5, y: 1 }}
        locations={[0, 0.2, 0.3, 1]}
        start={{ x: 0.5, y: 0 }}
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          // position: 'absolute',
          flex: 1,
          marginTop: Dimensions.get('window').height * 0.3,
        }}
      >
        <FastImage
          source={require('@images/common/golden-crown.webp')}
          style={styles.crown}
        />
        <StyledText
          variant="h-xxl"
          style={{
            color: colors.common.white,
          }}
        >
          {initData?.purchaseScreenOffersMap?.SUBSCRIPTION?.discount || 10}% OFF
        </StyledText>
        <StyledText
          variant="h-xxl"
          style={{
            color: colors.semantics.cosmicYellowCosmicYellow,
          }}
        >
          Premium
        </StyledText>
        <LinearGradient
          colors={['#FFFFFF00', '#FFFFFF4D', '#FFFFFF4D', '#FFFFFF00']}
          end={{ x: 1, y: 0.5 }}
          start={{ x: 0, y: 0.5 }}
          style={styles.gradient}
        >
          <StyledText style={{ color: colors.common.white }} variant="h3">
            JUST FOR YOU
          </StyledText>
        </LinearGradient>
        <StyledText
          variant="b1"
          style={{
            color: colors.primary.blueShadesBlue_6,
            letterSpacing: 2,
            marginVertical: dimensions[4],
          }}
        >
          PREMIUM INCLUDES
        </StyledText>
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
            <FastImage
              source={require('@assets/images/monetization/supervibes_black.webp')}
              style={{
                marginBottom: dimensions[1],
                width: dimensions[6],
                height: dimensions[6],
              }}
            />
            <StyledText
              variant="b2-m"
              style={{
                textAlign: 'center',
                color: colors.typography.tDisabled,
              }}
            >
              5 Supervibes / week
            </StyledText>
          </View>
          <View
            style={{
              height: '100%',
              backgroundColor: DIVIDER_COLOR,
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
            <FastImage
              source={require('@assets/images/monetization/compliments_black.webp')}
              style={{
                marginBottom: dimensions[1],
                width: dimensions[6],
                height: dimensions[6],
              }}
            />
            <StyledText
              variant="b2-m"
              style={{
                textAlign: 'center',
                color: colors.typography.tDisabled,
              }}
            >
              2 Compliments / week
            </StyledText>
          </View>
          <View
            style={{
              height: '100%',
              backgroundColor: DIVIDER_COLOR,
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
            <FastImage
              source={require('@assets/images/monetization/profiles_black.webp')}
              style={{
                marginBottom: dimensions[1],
                width: dimensions[6],
                height: dimensions[6],
              }}
            />
            <StyledText
              variant="b2-m"
              style={{
                textAlign: 'center',
                color: colors.typography.tDisabled,
              }}
            >
              2x Profiles everyday
            </StyledText>
          </View>
        </View>
      </LinearGradient>
      <View style={styles.buttonContainer}>
        <StyledText
          style={{
            color: colors.primary.blueShadesBlue_6,
            textAlign: 'center',
          }}
        >
          Normal price{' '}
          <StyledText
            style={{
              textDecorationLine: 'line-through',
              color: colors.primary.blueShadesBlue_6,
            }}
          >
            ₹{weeklyProduct?.priceBeforeDiscount}
          </StyledText>
        </StyledText>
        <PrimaryButton
          label={`Upgrade for ₹${weeklyProduct?.price} per week`}
          loading={loading}
          icon={
            <FastImage
              source={require('@images/monetization/crown-white.webp')}
              style={{
                width: 20,
                height: 20,
                bottom: 1,
              }}
            />
          }
          onPress={async () => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.PremiumOfferScreen,
              eventName: 'Buy Button',
              properties: {
                source: 'Weekend Offer Screen',
              },
            });
            startLoading();

            await initiateSubscription(
              initData?.purchaseScreenOffersMap?.SUBSCRIPTION
                ?.singleOfferScreenMeta?.productSkuId || '',
              initData?.purchaseScreenOffersMap?.SUBSCRIPTION
                ?.singleOfferScreenMeta?.basePlanIdentifier || '',
              initData?.purchaseScreenOffersMap?.SUBSCRIPTION
                ?.singleOfferScreenMeta?.offerIdentifier || ''
            );
          }}
        />
        <Timer
          color={colors.common.white}
          timeInMs={offerEndTime - Date.now()}
          onTimeEnd={() => {}}
        />
      </View>
      <Pressable
        style={styles.crossIcon}
        onPress={() => {
          navigation.goBack();
        }}
      >
        <CrossIcon color={colors.common.white} size={16} />
      </Pressable>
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

const styles = StyleSheet.create({
  buttonContainer: {
    backgroundColor: colors.typography.vampireBlack,
    gap: 20,
    paddingBottom: 40,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  container: {
    backgroundColor: colors.typography.vampireBlack,
    flex: 1,
  },
  crossIcon: {
    alignItems: 'center',
    borderColor: colors.common.white,
    borderRadius: 16,
    borderWidth: 1,
    height: 32,
    justifyContent: 'center',
    left: 24,
    position: 'absolute',
    top: 52,
    width: 32,
  },
  crown: {
    height: 80,
    marginVertical: dimensions[4],
    width: 60,
  },
  gradient: {
    alignContent: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: dimensions[2],
    marginVertical: dimensions[4],
    paddingVertical: 4,
    width: '100%',
  },
  image: {
    bottom: '30%',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
});

export default WeekendOffer;
