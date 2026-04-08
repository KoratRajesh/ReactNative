import { AnalyticsManager, EventEnum } from '@managers';
import {
  OutlinedText,
  PrimaryButton,
  ScreenFrame,
  StyledText,
} from '@components';

import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { Props } from './types';
import { View } from 'react-native';
import { dimensions } from '@foundation';
import { getAge } from '@utils';
import { styles } from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUserDetailsQuery } from '@hooks';

const SchmoozerScreen = ({ navigation, route }: Props) => {
  const { top, bottom } = useSafeAreaInsets();

  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };

  const { data } = useUserDetailsQuery();

  const onSubmit = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingWelcomeScreen,
      eventName: 'Continue button',
    });
    const isUnderAge = (getAge(data?.dob ?? new Date()) ?? 0) < 18;
    if (isUnderAge) {
      navigation.navigate('MemeVibeInit');
    } else {
      navigation.navigate('MemeVibeInit');
    }
  };

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.contentWrapper, contentWrapperStyle]}>
        <View style={styles.metaText}>
          <StyledText variant="h2">Welcome Schmoozer!</StyledText>
          <StyledText style={styles.extraMetaText} variant="b2-m">
            You’ve joined 2 Million+ users finding their vibe match. Ready to
            shine?
          </StyledText>
        </View>
        <View style={styles.card}>
          <FastImage
            resizeMode="cover"
            source={{ uri: route.params.profilePic }}
            style={styles.image}
          />
          <LinearGradient
            end={{ x: 0, y: 0.25 }}
            start={{ x: 0, y: 0 }}
            style={styles.upperGradient}
            colors={[
              'rgba(0, 0, 0, 0.72)',
              'rgba(0, 0, 0, 0.2866)',
              'rgba(0, 0, 0, 0)',
            ]}
          />
          <View style={styles.textView}>
            <OutlinedText style={styles.outlinedText} variant="h1-pro">
              Schmoozer
            </OutlinedText>
          </View>
          <AnimatedLottieView
            autoPlay
            cacheComposition={false}
            loop={false}
            source={require('@lottie/Onboarding/sparkles.json')}
            style={styles.lottie}
          />

          <LinearGradient
            end={{ x: 0, y: 1 }}
            start={{ x: 0, y: 0.55 }}
            style={styles.lowerGradient}
            colors={[
              'rgba(0, 0, 0, 0)',
              'rgba(0, 0, 0, 0.2208)',
              'rgba(0, 0, 0, 0.92)',
            ]}
          />
          <StyledText style={styles.name} variant="h2">{`${
            data?.firstName
          }, ${getAge(data?.dob as Date)}`}</StyledText>
          <FastImage
            source={require('@images/Onboarding/stamp.webp')}
            style={styles.stamp}
          />
        </View>

        <View
          style={[
            styles.buttonWrapper,
            { paddingBottom: bottom + dimensions[4] },
          ]}
        >
          <PrimaryButton label={"Let's go"} onPress={onSubmit} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default SchmoozerScreen;
