import { BaseButton, StyledText, UploadIcon } from '@components';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import FastImage from 'react-native-fast-image';

const IncognitoOnModal = ({ onClose, onPressCTA, screen }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.actionView}>
        <FastImage
          style={styles.gif}
          source={{
            uri: 'https://vormir.schmooze.tech/app-assets/gifs/incognito.gif',
          }}
        />
        <View style={{ gap: 12 }}>
          <StyledText
            style={{ textAlign: 'center' }}
            variant="h3"
          >{`Nice, You've gone Incognito!`}</StyledText>
          <StyledText style={{ textAlign: 'center' }}>
            {screen == 'photo'
              ? 'Now you can safely upload your photos'
              : 'Be seen only by people you like in Incognito mode'}
          </StyledText>
        </View>
        <BaseButton
          icon={screen == 'photo' ? <UploadIcon /> : null}
          label={screen == 'photo' ? 'Upload your photo' : 'OK, got it!'}
          onPress={onPressCTA}
        />
      </View>
    </View>
  );
};

export default IncognitoOnModal;
