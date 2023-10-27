import { View } from 'react-native';
import { styles } from './styles';
import { BaseButton, StyledText, UploadIcon } from '@components';
import FastImage from 'react-native-fast-image';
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
      <StyledText variant="h2">Upload Failed</StyledText>
      <FastImage
        source={require('@images/UGCFlow/errorDodge.webp')}
        style={{ height: 110, width: 160 }}
      />
      <StyledText style={{ textAlign: 'center', marginBottom: 12 }}>
        Your uploaded image has been failed. Please try again later.
      </StyledText>
      <View style={{ width: '100%' }}>
        <BaseButton
          icon={<UploadIcon />}
          label="Retry"
          size="lg"
          onPress={onPress}
        />
      </View>
    </View>
  );
};

export default MemeFailBottomSheet;
