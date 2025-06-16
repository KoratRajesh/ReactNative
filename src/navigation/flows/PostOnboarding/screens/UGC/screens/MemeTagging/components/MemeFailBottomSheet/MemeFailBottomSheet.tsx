import { View } from 'react-native';
import { styles } from './styles';
import { BaseButton, RefreshIcon, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const MemeFailBottomSheet = ({ onPressRetry }: Props) => {
  const onPress = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCUploadErrorPopup,
      eventName: 'Retry button',
    });
    onPressRetry();
  };
  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="cover"
        source={require('@images/UGCFlow/failed_icon.webp')}
        style={styles.iconWrap}
      />
      <View style={styles.infoWrap}>
        <StyledText style={styles.title} variant="h3">
          Upload failed
        </StyledText>
        <StyledText style={styles.subTitle} variant="b1-m">
          Not able to publish the meme at this time. Check the internet and try
          again.
        </StyledText>
      </View>
      <View style={styles.buttonWrap}>
        <BaseButton
          icon={<RefreshIcon />}
          label="Retry"
          size="lg"
          onPress={onPress}
        />
      </View>
    </View>
  );
};

export default MemeFailBottomSheet;
