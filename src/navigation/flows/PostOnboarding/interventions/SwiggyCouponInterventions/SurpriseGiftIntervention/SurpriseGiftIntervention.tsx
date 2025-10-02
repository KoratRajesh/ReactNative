import { Dimensions, Linking, View } from 'react-native';

import { AnalyticsManager } from '@managers';
import { BaseButton } from '@components';
import { EventEnum } from '@managers';
import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';
import { colors } from '@foundation';
import React from 'react';

const SWIGGY_COLOR = '#FF5200';

const width = Dimensions.get('window').width - 24;
const SurpriseGiftIntervention = ({
  onPressButton,
}: {
  onPressButton: () => void;
}) => {
  const height = (width * 663) / 882;
  return (
    <View
      style={{
        paddingHorizontal: 20,
      }}
    >
      <FastImage
        resizeMode="cover"
        source={require('@images/interventions/swiggy-coupon-rays.webp')}
        style={{
          position: 'absolute',
          aspectRatio: 882 / 663,
          left: 0,
          right: 0,
          top: 0,
        }}
      />
      <StyledText
        variant="h2"
        style={{
          textAlign: 'center',
          color: colors.primary.yaleBlue,

          marginTop: (3 * height) / 5,
        }}
      >
        Get a surprise gift from{' '}
        <StyledText
          variant="h2"
          style={{
            color: SWIGGY_COLOR,
          }}
        >
          Swiggy!
        </StyledText>
      </StyledText>
      <View
        style={{
          backgroundColor: colors.monoVariants.chillGrey_1,
          padding: 12,
          borderRadius: 20,

          marginTop: 28,
        }}
      >
        <StyledText
          variant="h4"
          style={{
            textAlign: 'center',
            color: colors.typography.vampireBlack,
            marginTop: 12,
          }}
        >
          Follow Schmooze now to reveal your surprise gift
        </StyledText>
        <FastImage
          source={require('@images/interventions/follow-schmooze-ig.webp')}
          style={{
            width: '100%',
            aspectRatio: 776 / 420,
            marginTop: 20,
          }}
        />
        <BaseButton
          label="Follow & win"
          icon={
            <FastImage
              source={require('@images/user-profile/ig-white.webp')}
              style={{
                height: 16,
                width: 16,
              }}
            />
          }
          onPress={() => {
            Linking.openURL('https://www.instagram.com/schmooze.or.snooze');
            onPressButton();
            AnalyticsManager.logEvent({
              eventType: EventEnum.SwiggyCoupon,
              eventName: 'Follow & win',
            });
          }}
        />
      </View>
    </View>
  );
};

export default React.memo(SurpriseGiftIntervention);
