import { BaseButton, StyledText, UploadIcon } from '@components';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import FastImage from '@d11/react-native-fast-image';
import { useAppAssets } from '@hooks';

const IncognitoOnModal = ({ onClose, onPressCTA, screen }: Props) => {
  const { data: incognitoGif } = useAppAssets({
    select: (data) => data.gifs['incognito'],
  });

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.actionView}>
        <FastImage source={{ uri: incognitoGif }} style={styles.gif} />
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
