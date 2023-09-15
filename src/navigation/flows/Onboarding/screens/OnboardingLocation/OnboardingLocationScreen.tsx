import { BaseButton, OutlinedText, ScreenFrame, StyledText } from '@components';
import { colors } from '@foundation';
import { Logger, truncateDecimal } from '@utils';
import FastImage from 'react-native-fast-image';
import { useState } from 'react';
import { View } from 'react-native';
import type { Props } from './types';
import { useUserDetailsMutation } from '@hooks';
import { LocationManager } from '@managers';

const OnboardingLocationScreen = ({ navigation }: Props) => {
  const { mutateAsync } = useUserDetailsMutation({
    onSuccess: (data) => {
      if (data.userMoveRegion.case === 'IN_TG') {
        navigation.navigate('OnboardingInit');
      } else {
        navigation.navigate('LocationBlocker');
      }
    },
  });
  const [loading, setLoading] = useState(false);

  const onPressAllow = async () => {
    setLoading(true);
    try {
      await LocationManager.requestPermission();
      const { latitude, longitude } = await LocationManager.getCoordinates();
      // TODO: This is taking a lot of time. Please check before pushing to release
      await mutateAsync({
        locationLat: truncateDecimal(latitude, 6),
        locationLon: truncateDecimal(longitude, 6),
      });
    } catch (error) {
      Logger.error({ error });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenFrame screenName="Onboarding">
      <View
        style={{ paddingTop: 100, paddingHorizontal: 20, gap: 24, flex: 1 }}
      >
        <View style={{ gap: 12 }}>
          <OutlinedText shadowVariant="lg" variant="a1-black">
            Hi you,
          </OutlinedText>
          <StyledText variant="h2">{`Let's check if we're available in your city`}</StyledText>
        </View>
        <View
          style={{
            overflow: 'hidden',
            borderRadius: 20,
          }}
        >
          <FastImage
            resizeMode="contain"
            source={require('@images/Onboarding/Map.webp')}
            style={{
              width: '100%',
              aspectRatio: 1,
              backgroundColor: colors.white,
            }}
          />
          <View
            style={{
              backgroundColor: colors.blueL5,
              padding: 16,
              flexDirection: 'row',
              gap: 8,
              alignItems: 'center',
            }}
          >
            <FastImage
              source={require('@images/location-permission-screen/location.webp')}
              style={{ aspectRatio: 1, height: 40 }}
            />
            {/* TODO: the count should come from config api, for now it is hard coded. Check before pushing to release */}
            <StyledText>We’re live in 6 locations in India</StyledText>
          </View>
        </View>
      </View>
      <View style={{ paddingBottom: 32, paddingHorizontal: 20 }}>
        <BaseButton
          isDisabled={loading}
          isLoading={loading}
          label="Allow Location"
          onPress={onPressAllow}
        />
      </View>
    </ScreenFrame>
  );
};

export default OnboardingLocationScreen;
