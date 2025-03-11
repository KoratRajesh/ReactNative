import { View } from 'react-native';
import { styles } from './styles';
import { StyledText } from '@components';
import FastImage from 'react-native-fast-image';

const MAX_VIDEO_MB = 10;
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
          Video size exceeds the limit
        </StyledText>
        <StyledText style={styles.subTitle} variant="b1-m">
          {`We only support video memes up to ${MAX_VIDEO_MB}MB. Please compress and re upload.`}
        </StyledText>
      </View>
    </View>
  );
};

export default SizeLimitBottomSheet;
