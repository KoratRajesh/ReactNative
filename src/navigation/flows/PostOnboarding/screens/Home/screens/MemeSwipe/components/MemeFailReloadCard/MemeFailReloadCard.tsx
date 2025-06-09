import { Pressable, View } from 'react-native';
import { RefreshIcon, StyledText } from '@components';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { colors } from '@foundation';
import styles from './styles';

const MemeFailReloadCard = ({ onPressRetry }: Props) => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        source={require('@images/common/meme-fallback-bg.webp')}
        style={styles.bgImage}
      />
      <View style={styles.topView}>
        <FastImage
          resizeMode="contain"
          source={require('@images/common/meme-fallback.gif')}
          style={styles.catGif}
        />
      </View>
      <View style={styles.insideWrapper}>
        <View style={styles.failedIcon}>
          <FastImage
            resizeMode="cover"
            source={require('@images/UGCFlow/failed_icon.webp')}
            style={styles.iconWrap}
          />
        </View>
        <View style={styles.infoWrapper}>
          <StyledText style={styles.infoTitle} variant="h3">
            Oops! Meme not loading at the moment
          </StyledText>
          <StyledText style={styles.infoSubTitle} variant="b2-m">
            Click retry to bring it back from the Memeverse!
          </StyledText>
        </View>
        <Pressable style={styles.retryButton} onPress={onPressRetry}>
          <RefreshIcon color={colors.primary.yaleBlue} size={16} />
          <StyledText style={styles.retryText} variant="h4">
            Retry
          </StyledText>
        </Pressable>
      </View>
    </View>
  );
};

export default MemeFailReloadCard;
