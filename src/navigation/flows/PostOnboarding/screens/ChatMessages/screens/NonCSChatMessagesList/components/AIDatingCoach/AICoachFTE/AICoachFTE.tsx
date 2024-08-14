import { Pressable, View } from 'react-native';
import { borderRadii, colors } from '@foundation';

import FastImage from 'react-native-fast-image';
import { StyledText } from '@components';
import { convertBase100ToHex } from '@utils';

const AICoachFTE = () => {
  return (
    <Pressable
      style={{
        backgroundColor: colors.common.black + convertBase100ToHex(40),
        flex: 1,
        paddingHorizontal: 20,
      }}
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
            resizeMode="contain"
            source={require('@images/ai-chat-assistant/genie-ftue.webp')}
            style={{
              aspectRatio: 335 / 183,
            }}
          />
          <StyledText
            variant="h4"
            style={{
              textAlign: 'center',
              color: colors.typography.vampireBlack,
            }}
          >
            {'Not sure what to say? Ask our Genie dating assistant'}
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
        <View
          style={{
            height: 48,
            width: 48,
            borderRadius: borderRadii.full,
            backgroundColor: colors.background.white,
            alignContent: 'center',
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1.4,
            borderColor: colors.divider.dividerBlueDiv,
          }}
        >
          <FastImage
            source={require('@images/ai-bot-screen/ai-bot.webp')}
            style={{
              height: 24,
              width: 24,
            }}
          />
        </View>
      </View>
    </Pressable>
  );
};

export default AICoachFTE;
