import * as Haptics from 'expo-haptics';

import {
  BaseButton,
  CopyIcon,
  LinkIcon,
  Show,
  StyledText,
  TextButton,
} from '@components';
import { Linking, Pressable, View } from 'react-native';

import { AnalyticsManager } from '@managers';
import AnimatedLottieView from 'lottie-react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { EventEnum } from '@managers';
import FastImage from '@d11/react-native-fast-image';
import Toast from 'react-native-toast-message';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import React, { useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUserDetailsQuery } from '@hooks';

const SWIGGY_COUPON_COLOR = '#FF5200';
const SwiggyCouponModal = ({
  onDismiss,
  onHowToRedeemPress,
  onPressCopyCouponCode,
  onPressRedeemCoupon,
}: {
  onDismiss: () => void;
  onHowToRedeemPress: () => void;
  onPressCopyCouponCode: () => void;
  onPressRedeemCoupon: () => void;
}) => {
  const { top } = useSafeAreaInsets();
  const { data: isEvenUserId } = useUserDetailsQuery({
    select: (data) => data.userId % 2 === 0,
  });
  useEffect(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, []);
  return (
    <View
      style={{
        flex: 1,
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
      }}
    >
      <Pressable
        style={{
          flex: 1,
          backgroundColor: colors.common.black + convertBase100ToHex(70),
        }}
        onPress={onDismiss}
      />
      <View
        style={{
          paddingHorizontal: 20,
          position: 'absolute',
          left: 20,
          right: 20,
          bottom: 40,
          paddingVertical: 20,
          borderRadius: 20,
          backgroundColor: colors.common.white,
        }}
      >
        <FastImage
          source={require('@images/interventions/dineout-confetti.webp')}
          style={{
            width: '100%',
            aspectRatio: 335 / 160,
          }}
        />
        <AnimatedLottieView
          autoPlay
          cacheComposition
          loop={false}
          resizeMode="cover"
          source={require('@lottie/common/confetti.json')}
          style={{
            aspectRatio: 335 / 180,
            position: 'absolute',
            top: 0,
            left: -20,

            right: -20,
          }}
        />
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
        <Show when={isEvenUserId ?? false}>
          <View
            style={{
              flexDirection: 'row',
              paddingVertical: 12,
              borderRadius: 12,
              paddingHorizontal: 12,
              backgroundColor: colors.monoVariants.chillGrey_1,
              marginTop: 32,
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
              {' DO300    '}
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
                Clipboard.setString('DO300');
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
        </Show>
        <View
          style={{
            height: 32,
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
            Linking.openURL('https://swiggy.onelink.me/888564224/w9ez75sa');
          }}
        />
        <View
          style={{
            marginTop: 8,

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
      </View>
    </View>
  );
};

export default React.memo(SwiggyCouponModal);
