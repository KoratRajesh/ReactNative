import { BaseButton, RefreshIcon, StyledText } from '@components';

import FastImage from 'react-native-fast-image';
import { View } from 'react-native';
import { colors } from '@foundation';

const AIResponseContainer = ({ responses, onPressUse, currentIndex }) => {
  return (
    <View
      style={{
        backgroundColor: colors.background.arcticBlue,
        marginTop: 16,
        padding: 12,
        paddingBottom: 40,
      }}
    >
      <View
        style={{
          padding: 12,
          gap: 8,
          borderRadius: 16,
          backgroundColor: colors.common.white,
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
            gap: 12,
            alignContent: 'center',
            justifyContent: 'flex-end',
            alignItems: 'center',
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
          <BaseButton label="Use this" size="sm" onPress={onPressUse} />
        </View>
      </View>
    </View>
  );
};

export default AIResponseContainer;
