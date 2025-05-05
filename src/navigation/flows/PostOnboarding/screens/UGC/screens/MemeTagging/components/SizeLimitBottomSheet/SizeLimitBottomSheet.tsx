import { View } from 'react-native';
import { styles } from './styles';
import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';

const MAX_VIDEO_MB = 10;
const MAX_VIDEO_SECONDS = 45;
const SizeLimitBottomSheet = () => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="cover"
        source={require('@images/UGCFlow/failed_icon.webp')}
        style={styles.iconWrap}
      />
      <View style={styles.infoWrap}>
        <StyledText style={styles.title} variant="h3">
          Video does not meet specifications
        </StyledText>
        <StyledText style={styles.subTitle} variant="b1-m">
          {`We only support video memes up to ${MAX_VIDEO_MB} MB and ${MAX_VIDEO_SECONDS} seconds in duration.
          Please edit or compress and try again.`}
        </StyledText>
      </View>
    </View>
  );
};

export default SizeLimitBottomSheet;
