import * as Haptics from 'expo-haptics';

import { BaseButton, CopyIcon, LinkIcon, TextButton } from '@components';
import { Linking, Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { useRef, useState } from 'react';

import { AnalyticsManager } from '@managers';
import AnimatedLottieView from 'lottie-react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { EventEnum } from '@managers';
import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';
import { TapToRevealSheetProps } from '../types';
import Toast from 'react-native-toast-message';
import { convertBase100ToHex } from '@utils';
import { useFetchInitData } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const SWIGGY_COUPON_COLOR = '#FF5200';

const TapToRevealSheet = ({
  onDismiss,
  onHowToRedeemPress,
  onPressCopyCouponCode,
  onPressRedeemCoupon,
}: TapToRevealSheetProps) => {
  const [ishowCoupon, setIshowCoupon] = useState(false);
  const onTapCard = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIshowCoupon(true);
    AnalyticsManager.logEvent({
      eventType: EventEnum.SwiggyCoupon,
      eventName: 'Tap to reveal',
    });
  };

  return (
    <View>
      {ishowCoupon ? (
        <SwiggyCouponModal
          onDismiss={onDismiss}
          onHowToRedeemPress={onHowToRedeemPress}
          onPressCopyCouponCode={onPressCopyCouponCode}
          onPressRedeemCoupon={onPressRedeemCoupon}
        />
      ) : (
        <TapToRevealView onTapCard={onTapCard} />
      )}
    </View>
  );
};

export default TapToRevealSheet;

const TapToRevealView = ({ onTapCard }: { onTapCard: () => void }) => {
  return (
    <Pressable
      style={{
        gap: 20,
        paddingHorizontal: 20,
        paddingVertical: 6,
        alignItems: 'center',
      }}
      onPress={onTapCard}
    >
      <StyledText
        variant="b2-m"
        style={{
          textAlign: 'center',
          color: colors.typography.onyx,
        }}
      >
        Your first date’s on us! 🎉
      </StyledText>
      <View
        style={{
          height: dimensions[40],
          width: dimensions[40],
          justifyContent: 'center',
          alignItems: 'center',
          gap: 12,
          overflow: 'hidden',
          borderRadius: 8,
        }}
      >
        <FastImage
          source={require('@images/swiggy/taptoreveal.webp')}
          style={{
            width: '100%',
            height: '100%',
            position: 'absolute',
            borderRadius: 8,
            overflow: 'hidden',
          }}
        />
        <FastImage
          resizeMode="contain"
          source={require('@images/swiggy/coffeestroke.webp')}
          style={{
            width: 64,
            height: 50,
          }}
        />
        <StyledText
          style={{ color: colors.background.tidalGreen }}
          variant="b2-b"
        >
          Tap to reveal
        </StyledText>
      </View>
      <StyledText
        variant="h4"
        style={{
          textAlign: 'center',
          color: colors.typography.vampireBlack,
        }}
      >
        {`Good chats deserve a great date, don’t they? `}
      </StyledText>
    </Pressable>
  );
};

const SwiggyCouponModal = ({
  onDismiss,
  onHowToRedeemPress,
  onPressRedeemCoupon,
  onPressCopyCouponCode,
}: {
  onDismiss: () => void;
  onHowToRedeemPress: () => void;
  onPressCopyCouponCode: () => void;
  onPressRedeemCoupon: () => void;
}) => {
  const lottieRef = useRef<AnimatedLottieView>(null);
  const { top } = useSafeAreaInsets();

  const { data: initData } = useFetchInitData({
    select: (data) => ({
      couponCode: data.swiggyValentinesCampaignDetails.couponCode,
      linkUrl: data.swiggyValentinesCampaignDetails.linkUrl,
    }),
  });
  const couponCode = initData?.couponCode ?? 'SCHMOOZE300';
  const linkUrl =
    initData?.linkUrl ?? 'https://swiggy.onelink.me/888564224/lwkdch7m';

  return (
    <View>
      <Pressable
        style={{
          flex: 1,
          backgroundColor: colors.common.black + convertBase100ToHex(70),
        }}
        onPress={onDismiss}
      />
      <>
        <FastImage
          resizeMode="contain"
          source={require('@images/interventions/rays.webp')}
          style={{
            position: 'absolute',
            top: -80,
            alignSelf: 'center',
            aspectRatio: 1,
            width: '100%',
          }}
        />
        <View
          style={{
            paddingHorizontal: 20,
            borderRadius: 20,
          }}
        >
          <AnimatedLottieView
            ref={lottieRef}
            autoPlay
            cacheComposition={false}
            loop={false}
            source={require('@lottie/common/confetti-sw.json')}
            style={{
              position: 'absolute',
              top: -80,
              alignSelf: 'center',
              height: 300,
              width: 300,
            }}
          />
          <View
            style={{
              width: '100%',
              aspectRatio: 335 / 160,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <FastImage
              resizeMode="contain"
              source={require('@images/interventions/dinout-coupon.webp')}
              style={{
                height: 110,
                aspectRatio: 134 / 81,
              }}
            />
          </View>

          <StyledText
            variant="h3"
            style={{
              textAlign: 'center',
              color: colors.typography.vampireBlack,
              marginTop: 32,
            }}
          >
            Congrats! You&apos;ve unlocked a{' '}
            {
              <StyledText
                variant="h3"
                style={{
                  color: SWIGGY_COUPON_COLOR,
                }}
              >
                Swiggy Dineout
              </StyledText>
            }{' '}
            coupon
          </StyledText>
          <StyledText
            variant="b2-m"
            style={{
              color: colors.typography.onyx,
              textAlign: 'center',
              marginTop: 8,
            }}
          >
            ✦ Up to ₹300 OFF on dining bills
          </StyledText>
          <View
            style={{
              flexDirection: 'row',
              paddingVertical: 12,
              borderRadius: 12,
              paddingHorizontal: 12,
              backgroundColor: colors.monoVariants.chillGrey_1,
              marginTop: 32,
              gap: 6,
            }}
          >
            <StyledText
              variant="b1-m"
              style={{
                color: colors.typography.onyx,
              }}
            >
              Coupon code:
            </StyledText>
            <StyledText
              variant="h4"
              style={{
                color: colors.typography.vampireBlack,
              }}
            >
              {couponCode}
            </StyledText>
            <View
              style={{
                flex: 1,
              }}
            />
            <Pressable
              onPress={() => {
                onPressCopyCouponCode();
                AnalyticsManager.logEvent({
                  eventType: EventEnum.SwiggyCoupon,
                  eventName: 'Copy coupon code',
                });
                Clipboard.setString(couponCode);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                Toast.show({
                  topOffset: top * 2,
                  type: 'infoToast',
                  props: {
                    text1: 'Code copied!',
                    bgColor: colors.greenShades.matchRecCard,
                    text1Color: colors.common.black,
                  },
                });
              }}
            >
              <CopyIcon color={colors.primary.yaleBlue} strokeWidth={2} />
            </Pressable>
          </View>
          <View
            style={{
              marginTop: 12,
              flex: 1,
              alignContent: 'center',
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'center',
            }}
          >
            <TextButton
              label="How to redeem this coupon?"
              onPress={onHowToRedeemPress}
            />
          </View>
          <View
            style={{
              height: 24,
            }}
          />
          <BaseButton
            icon={<LinkIcon color={colors.common.white} strokeWidth={1.6} />}
            iconPosition="right"
            label="Redeem now"
            onPress={() => {
              onPressRedeemCoupon();
              AnalyticsManager.logEvent({
                eventType: EventEnum.SwiggyCoupon,
                eventName: 'Redeem coupon',
              });
              Linking.openURL(linkUrl);
            }}
          />
        </View>
      </>
    </View>
  );
};
