import { BaseButton, StyledText, UploadIcon } from '@components';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import FastImage from 'react-native-fast-image';

const IncognitoModal = ({ onClose, onPressUpload }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.actionView}>
        <FastImage
          source={require('@gif/onboarding-screens/incognito.gif')}
          style={styles.gif}
        />
        <View style={{ gap: 12 }}>
          <StyledText
            style={{ textAlign: 'center' }}
            variant="h3"
          >{`Nice, You've gone Incognito!`}</StyledText>
          <StyledText style={{ textAlign: 'center' }}>
            Now you can safely upload your photos
          </StyledText>
        </View>
        <BaseButton
          icon={<UploadIcon />}
          label="Upload your photo"
          onPress={onPressUpload}
        />
      </View>
    </View>
  );
};

export default IncognitoModal;
