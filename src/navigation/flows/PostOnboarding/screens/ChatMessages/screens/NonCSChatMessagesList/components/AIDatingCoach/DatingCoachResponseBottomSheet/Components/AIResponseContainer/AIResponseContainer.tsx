import { BaseButton, RefreshIcon, StyledText } from '@components';

import FastImage from 'react-native-fast-image';
import { View } from 'react-native';
import { colors } from '@foundation';

const AIResponseContainer = ({ responses, onPressUse, currentIndex }) => {
  return (
    <View
      style={{
        padding: 12,
        gap: 8,
        borderRadius: 16,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          gap: 4,
        }}
      >
        <FastImage
          source={require('@images/ai-chat-assistant/coach-round-icon.webp')}
          style={{
            width: 16,
            height: 16,
            borderRadius: 8,
          }}
        />
        <StyledText
          variant="b2-m"
          style={{
            color: colors.typography.tDisabled,
          }}
        >
          Dating coach
        </StyledText>
      </View>
      <StyledText>{responses[currentIndex]}</StyledText>
      <View
        style={{
          width: '100%',
          height: 1.2,
          backgroundColor: colors.divider.dividerWhiteDiv,
        }}
      />
      <View
        style={{
          flexDirection: 'row',
          gap: 8,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            gap: 8,
          }}
        >
          <RefreshIcon color={colors.primary.yaleBlue} />
          <StyledText>Refresh</StyledText>
        </View>
      </View>
      <BaseButton label="Use this" size="md" onPress={onPressUse} />
    </View>
  );
};

export default AIResponseContainer;
