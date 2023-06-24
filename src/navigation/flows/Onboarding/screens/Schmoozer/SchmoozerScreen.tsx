import { View } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import AnimatedLottieView from 'lottie-react-native';

import { dimensions } from '@foundation';

import {
  Experimental_Button as ExperimentalButton,
  OutlinedText,
  ScreenFrame,
  StyledText,
} from '@components';
import { styles } from './styles';

import type { Props } from './types';
import { LinearGradient } from 'expo-linear-gradient';
import { useUserDetailsQuery } from '@hooks';
import { getAge } from '@utils';

const SchmoozerScreen = ({ navigation, route }: Props) => {
  const { top, bottom } = useSafeAreaInsets();

  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  const { data } = useUserDetailsQuery();

  const onSubmit = () => {
    navigation.navigate('MatchPreferencesInit');
  };

  return (
    <ScreenFrame>
      <View style={[styles.contentWrapper, contentWrapperStyle]}>
        <View style={styles.metaText}>
          <StyledText variant="h1-pro">You are awesome</StyledText>
          <StyledText style={styles.extraMetaText} variant="b1-m">
            Glad to have you in the growing community of schmoozers
          </StyledText>
        </View>
        <View style={styles.card}>
          <Image
            contentFit="fill"
            source={route.params.profilePic}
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
            <OutlinedText style={styles.title}>Schmoozer</OutlinedText>
          </View>
          <AnimatedLottieView
            autoPlay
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
          <Image
            source={require('@images/Onboarding/stamp.webp')}
            style={styles.stamp}
          />
        </View>

        <View style={[styles.buttonWrapper, buttonWrapperStyle]}>
          <ExperimentalButton
            // isDisabled
            // isLoading
            label={'Continue'}
            onPress={onSubmit}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default SchmoozerScreen;
