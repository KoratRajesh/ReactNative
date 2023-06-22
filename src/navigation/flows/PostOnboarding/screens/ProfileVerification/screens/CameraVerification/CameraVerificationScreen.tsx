import { BackWithShaftIcon, IconButton, ScreenFrame } from '@components';
import { dimensions } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { Props } from './types';

const CameraVerificationScreen = ({ navigation }: Props) => {
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  return (
    <ScreenFrame>
      <View>
        <View style={styles.header}>
          <IconButton
            icon={<BackWithShaftIcon size={dimensions[4]} />}
            size="md"
            onPress={navigateToPreviousScreen}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default CameraVerificationScreen;
