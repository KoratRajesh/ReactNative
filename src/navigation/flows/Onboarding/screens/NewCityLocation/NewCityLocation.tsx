import { BaseButton, OutlinedText, ScreenFrame, StyledText } from '@components';

import { colors, dimensions } from '@foundation';
import FastImage from 'react-native-fast-image';

import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const NewCityLocationScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[{ flex: 1 }, wrapperStyles]}>
        <OutlinedText
          shadowVariant="lg"
          style={{ alignSelf: 'center' }}
          variant="h2-pro"
        >
          SCHMOOZE
        </OutlinedText>
        <View style={{ paddingTop: 44, alignItems: 'center', gap: 16 }}>
          <FastImage
            source={require('@images/location-permission-screen/location.webp')}
            style={{ aspectRatio: 1, height: 100 }}
          />
          <StyledText variant="h2">
            We just launched in
            <StyledText
              variant="h2"
              style={{
                color: colors.blueTypo,
              }}
            >
              {` ${route.params.city}!`}
            </StyledText>
          </StyledText>
          <StyledText
            variant="b2-m"
            style={{
              color: colors.onyxBlue,
            }}
          >
            You are part of the first
            <StyledText
              variant="b2-b"
              style={{
                color: colors.blueTypo,
              }}
            >
              {' #1000 '}
            </StyledText>
            users
          </StyledText>
        </View>
        <View
          style={{
            flex: 1,
          }}
        />
        <View
          style={{
            paddingBottom: 60,
            alignItems: 'center',
            paddingHorizontal: 20,
            borderRadius: 20,
          }}
        >
          <FastImage
            source={{
              uri: 'https://vormir.schmooze.tech/app-assets/gifs/newCity.gif',
            }}
            style={{
              width: '100%',
              height: 220,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
            }}
          />
          <View
            style={{
              backgroundColor: colors.cardBG,
              paddingVertical: 20,
              paddingHorizontal: 16,
              gap: 8,
              borderBottomLeftRadius: 20,
              borderBottomRightRadius: 20,
              width: '100%',
            }}
          >
            <StyledText
              style={{ textAlign: 'center', color: colors.onyxBlue }}
              variant="b1-m"
            >
              As we add more users..
            </StyledText>
            <StyledText
              style={{ textAlign: 'center', marginBottom: 12 }}
              variant="h4"
            >
              Is it okay if we match you with users in other cities?
            </StyledText>
            <BaseButton
              label={'Yes, get me in!'}
              onPress={async () => {
                AnalyticsManager.logEvent({
                  eventName: 'Yes button',
                  eventType: EventEnum.LocationBlocker,
                });
                navigation.navigate('OnboardingInit');
              }}
            />
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default NewCityLocationScreen;
