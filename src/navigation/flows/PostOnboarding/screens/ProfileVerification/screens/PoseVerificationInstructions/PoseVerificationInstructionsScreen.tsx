import { BackIcon, IconButton, ScreenFrame } from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';

const PoseVerificationInstructions = ({ navigation }: Props) => {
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
          source={require('@images/profile-verification-screen/verify-instruction-tooltip.webp')}
          style={{
            width: '80%',
            height: 60,
            alignSelf: 'center',
          }}
        />
        <FastImage resizeMode="contain" source={{}} />
      </View>
    </ScreenFrame>
  );
};

export default PoseVerificationInstructions;
