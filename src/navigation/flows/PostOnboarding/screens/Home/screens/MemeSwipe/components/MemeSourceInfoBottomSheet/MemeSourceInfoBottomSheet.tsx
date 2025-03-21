import { StyledText } from '@components';
import { View } from 'react-native';
import { styles } from './styles';
import FastImage from 'react-native-fast-image';

const MemeSourceInfoBottomSheet = () => {
  const infoText = 'This meme is sourced from Instagram';
  return (
    <View style={styles.wrapper}>
      <FastImage
        source={require('@images/meme-swipe-screen/instagram.webp')}
        style={styles.socialMediaIcon}
      />
      <StyledText style={styles.sourceName} variant="h4">
        dankkinda_memes
      </StyledText>
      <StyledText style={styles.sourceInfo} variant="b1-m">
        {infoText}
      </StyledText>
    </View>
  );
};

export default MemeSourceInfoBottomSheet;
