import { BackIcon, IconButton, ScreenFrame, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';

const PhotoConfirmationScreen = ({ navigation }: Props) => {
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[8]),
  };
  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <IconButton
            colorScheme="white"
            icon={<BackIcon color={colors.blueTypo} size={dimensions[4]} />}
            size="md"
            onPress={navigateToPreviousScreen}
          />
        </View>

        <FastImage
          resizeMode="contain"
          source={require('@images/profile-verification-screen/confirm-image-tooltip.webp')}
          style={{
            width: '80%',
            height: 60,
          }}
        />
        <StyledText>
          Make sure your pose is as similar as possible to the original photo
        </StyledText>
        <View>
          <FastImage
            source={{
              uri: 'https://res.cloudinary.com/schmooze/image/upload/v1696680319/IMG_683337_1_fa9gr0.png',
            }}
          />
          <FastImage />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PhotoConfirmationScreen;
