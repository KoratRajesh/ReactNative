import {
  ScreenFrame,
  OutlinedText,
  Experimental_Button as ExperimentalButton,
} from '@components';
import { dimensions } from '@foundation';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { styles } from './styles';
import { Image } from 'expo-image';
const OnboardingInit = () => {
  const { top, bottom } = useSafeAreaInsets();

  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[30]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };
  const onProceed = () => console.log('lol');

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, contentWrapperStyle]}>
        <View style={styles.innerWrapperStyle}>
          <OutlinedText variant="a1">{'Hi you,\nWe are Schmooze'}</OutlinedText>
          <Image
            source={require('@images/Onboarding/frozen-olaf.webp')}
            style={{ height: 188, width: 335 }}
          />
        </View>
        <View style={[styles.buttonWrapper, buttonWrapperStyle]}>
          <ExperimentalButton label="Continue" onPress={onProceed} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default OnboardingInit;
