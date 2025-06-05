import { BaseButton, ScreenFrame, StyledText } from '@components';

import { colors, dimensions } from '@foundation';
import FastImage from '@d11/react-native-fast-image';

import { Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import AnimatedLottieView from 'lottie-react-native';
import styles from './styles';
import { useEffect, useState } from 'react';
import { NewLocationModal } from './components';

const NewCityLocationScreen = ({ navigation, route }: Props) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[13]) };

  const onSubmit = () => {
    setIsModalVisible(false);
    setTimeout(() => {
      navigateToOnboarding();
    }, 100);
  };
  const navigateToOnboarding = () => {
    navigation.navigate('OnboardingInit');
  };
  const onPressButton = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingLocation,
      eventName: 'Other City Screen Yes Button',
      properties: {
        region: route.params.showModal ? 'LV_TG' : 'NON_TG',
      },
    });
    if (route.params.showModal) {
      setIsModalVisible(true);
    } else {
      navigateToOnboarding();
    }
  };

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingLocation,
      eventName: 'Permission Screen Appeared',
    });
  }, []);

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[{ flex: 1 }, wrapperStyles]}>
        <View style={{ alignItems: 'center', gap: 8 }}>
          <FastImage
            source={require('@images/location-permission-screen/location.webp')}
            style={styles.locationIcon}
          />
          <StyledText variant="h2">
            We just launched in
            <StyledText
              variant="h2"
              style={{
                color: colors.primary.yaleBlue,
              }}
            >
              {` ${route.params.city}!`}
            </StyledText>
          </StyledText>
          <StyledText
            variant="b2-m"
            style={{
              color: colors.typography.onyx,
            }}
          >
            You are part of the first
            <StyledText
              variant="b2-b"
              style={{
                color: colors.primary.yaleBlue,
                flex: 1,
              }}
            >
              {' #1000 '}
            </StyledText>
            users🎉 in your city
          </StyledText>
        </View>
        <View
          style={{
            flex: 1,
          }}
        />
        <View style={styles.bottomWrapper}>
          <View style={styles.lottieWrapper}>
            <AnimatedLottieView
              autoPlay
              loop
              cacheComposition={false}
              source={require('@lottie/Onboarding/locaiton-india.json')}
              style={{ flex: 1 }}
            />
          </View>

          <View style={styles.cardWrapper}>
            <StyledText
              variant="b1-m"
              style={{
                textAlign: 'center',
                color: colors.typography.onyx,
              }}
            >
              As we add more users..
            </StyledText>
            <StyledText
              style={{ textAlign: 'center', marginBottom: 12 }}
              variant="h4"
            >
              Is it okay if we match you with users in other cities?
            </StyledText>
            <BaseButton label={'Yes, get me in!'} onPress={onPressButton} />
          </View>
        </View>
      </View>
      <Modal transparent animationType="fade" visible={isModalVisible}>
        <NewLocationModal
          data={{
            body: route.params.body,
            header: route.params.header,
            highlightWordsHeader: route.params.highlightWordsHeader,
          }}
          onClose={() => setIsModalVisible(false)}
          onSubmit={onSubmit}
        />
      </Modal>
    </ScreenFrame>
  );
};

export default NewCityLocationScreen;
