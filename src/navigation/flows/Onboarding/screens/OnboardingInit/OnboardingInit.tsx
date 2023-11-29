import { ScreenFrame, OutlinedText, BaseButton } from '@components';
import { dimensions } from '@foundation';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { styles } from './styles';
import FastImage from 'react-native-fast-image';
import { Props } from './types';
import { useEffect } from 'react';
import Toast from 'react-native-toast-message';

const OnboardingInit = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();

  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[30]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };
  const onProceed = () => navigation.navigate('NameGenderForm');

  useEffect(() => {
    Toast.show({
      type: 'successToast',
      text1: `We're live in your city!`,
    });
  }, []);

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.wrapper, contentWrapperStyle]}>
        <View style={styles.innerWrapperStyle}>
          <OutlinedText shadowVariant="lg" variant="a1">
            {`Let's set up your Schmooze profile!`}
          </OutlinedText>
          <FastImage
            source={require('@gif/onboarding-screens/onboarding-hi.gif')}
            style={styles.image}
          />
        </View>
        <View style={[styles.buttonWrapper, buttonWrapperStyle]}>
          <BaseButton label="Continue" onPress={onProceed} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default OnboardingInit;
