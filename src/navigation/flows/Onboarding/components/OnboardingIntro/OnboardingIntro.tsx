import { PrimaryButton, ScreenFrame, StyledText } from '@components';
import { View } from 'react-native';
import styles from './styles';
import { useAppAssets } from '@hooks';
import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';

const OnboardingIntro = ({ text, imageType, onPress, isLoading }: Props) => {
  const { data: onboardingPicture } = useAppAssets({
    select: (data) => data.other[imageType],
  });
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={styles.container}>
          <StyledText style={styles.text} variant="h2">
            {text}
          </StyledText>
        </View>
        <View style={styles.imageWrapper}>
          <FastImage
            resizeMode="contain"
            source={{ uri: onboardingPicture ?? '' }}
            style={styles.image}
          />
        </View>
        <View style={styles.buttonWrapper}>
          <PrimaryButton
            isDisabled={isLoading}
            isLoading={isLoading}
            label="Continue"
            onPress={onPress}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default OnboardingIntro;
