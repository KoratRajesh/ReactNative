import { Pressable, View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';

const AICoachFTE = ({ onPressBot, onDismiss }) => {
  return (
    <Pressable
      style={{
        backgroundColor: colors.common.black + convertBase100ToHex(72),
        flex: 1,
      }}
      onPress={onDismiss}
    >
      <View
        style={{
          position: 'absolute',
          bottom: 40,
          left: 20,
          right: 20,
        }}
      >
        <View
          style={{
            width: '100%',
            backgroundColor: colors.common.white,
            borderTopLeftRadius: 12,
            borderTopRightRadius: 12,
            overflow: 'hidden',
            paddingBottom: 16,
            borderBottomRightRadius: 12,
          }}
        >
          <FastImage
            resizeMode="cover"
            source={require('@images/ai-chat-assistant/genie-ftue-new.webp')}
            style={{
              aspectRatio: 335 / 183,
            }}
          />
          <StyledText
            variant="h4"
            style={{
              textAlign: 'center',
              color: colors.typography.vampireBlack,
              padding: 8,
            }}
          >
            {'Not sure what to say? Ask Genie our dating assistant'}
          </StyledText>
        </View>

        <View
          style={{
            width: 0,
            height: 0,
            backgroundColor: colors.common.transparent,
            borderStyle: 'solid',
            borderRightWidth: 20,
            borderTopWidth: 20,
            borderRightColor: colors.common.transparent,
            borderTopColor: colors.common.white,
          }}
        />
        <Pressable
          style={{
            alignContent: 'center',
            alignItems: 'center',
            backgroundColor: colors.background.arcticBlue,
            borderRadius: 24,
            height: 48,
            justifyContent: 'center',
            width: 48,
          }}
          onPress={onPressBot}
        >
          <FastImage
            source={require('@images/ai-chat-assistant/genie-chat-icon.webp')}
            style={{
              height: 44,
              width: 44,
            }}
          />
        </Pressable>
      </View>
    </Pressable>
  );
};

export default AICoachFTE;
