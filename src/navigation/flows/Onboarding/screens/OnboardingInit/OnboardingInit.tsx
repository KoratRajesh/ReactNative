import { ScreenFrame, OutlinedText, BaseButton } from '@components';
import { dimensions } from '@foundation';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { styles } from './styles';
import FastImage from 'react-native-fast-image';
import { Props } from './types';
import { useAppAssets } from '@hooks';

const OnboardingInit = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();

  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[30]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };
  const { data: onboardGif } = useAppAssets({
    select: (data) => data.gifs['onboarding-hi-min'],
  });

  const onProceed = () => navigation.navigate('NameGenderForm');

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.wrapper, contentWrapperStyle]}>
        <View style={styles.innerWrapperStyle}>
          <OutlinedText shadowVariant="lg" variant="h1">
            {`Let's set up your Schmooze profile!`}
          </OutlinedText>
          <FastImage
            style={styles.image}
            source={{
              uri: onboardGif ?? '',
            }}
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
