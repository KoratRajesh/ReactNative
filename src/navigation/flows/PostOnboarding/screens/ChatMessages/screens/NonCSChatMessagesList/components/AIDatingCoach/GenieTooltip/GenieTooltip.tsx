import { Pressable, View } from 'react-native';

import { CrossIcon } from '@components';
import FastImage from 'react-native-fast-image';
import { colors } from '@foundation';

const GenieTooltip = ({ onDismiss, onPress }) => {
  return (
    <View
      style={{
        position: 'absolute',
        bottom: 32,
        left: 20,
        right: 20,
      }}
    >
      <Pressable
        style={{
          borderRadius: 20,
          backgroundColor: colors.typography.vampireBlack,
          padding: 12,
          flexDirection: 'row',
          gap: 24,
        }}
        onPress={onPress}
      >
        <FastImage
          resizeMode="contain"
          source={require('@images/ai-chat-assistant/genie-girl-black.webp')}
          style={{
            height: 86,
            left: 20,
            aspectRatio: 80 / 86,
          }}
        />
        <FastImage
          resizeMode="contain"
          source={require('@images/ai-chat-assistant/genie-bubble-black.webp')}
          style={{
            height: 80,
            aspectRatio: 200 / 80,
          }}
        >
          <Pressable
            style={{
              position: 'absolute',
              right: -4,
              top: -4,
              justifyContent: 'center',
              alignContent: 'center',
              height: 24,
              width: 24,
              borderRadius: 12,
              alignItems: 'center',
              backgroundColor: colors.common.black,
            }}
            onPress={onDismiss}
          >
            <CrossIcon color={colors.common.white} size={16} />
          </Pressable>
        </FastImage>
      </Pressable>
      <View
        style={{
          width: 0,
          height: 0,
          backgroundColor: colors.common.transparent,
          borderStyle: 'solid',
          borderLeftWidth: 16,
          borderRightWidth: 20,
          borderBottomWidth: 40,
          bottom: 19,
          left: 2.1,
          borderLeftColor: colors.common.transparent,
          borderRightColor: colors.common.transparent,
          borderBottomColor: colors.typography.vampireBlack,
          transform: [{ rotate: '90deg' }],
        }}
      />
    </View>
  );
};

export default GenieTooltip;
