import { Radio, StyledText } from '@components';

import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

const PersonaSelectionSheet = () => {
  return (
    <View
      style={{
        gap: 12,
        alignContent: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
      }}
    >
      <FastImage
        source={require('@images/ai-bot-screen/ai-bot-icon.webp')}
        style={{
          height: dimensions[20],
          width: dimensions[20],
        }}
      />
      <StyledText variant="h3">Select your Cupid persona</StyledText>
      <View
        style={{
          borderRadius: 12,
          backgroundColor: colors.common.white,
          paddingRight: 20,
          overflow: 'hidden',
          gap: 12,
          alignItems: 'center',
          flexDirection: 'row',
          borderColor: colors.others.blueL3,
          borderWidth: 2,
        }}
      >
        <FastImage
          source={require('@images/ai-bot-screen/roast-image.webp')}
          style={{
            height: 100,
            aspectRatio: 112 / 100,
          }}
        />
        <View
          style={{
            flex: 1,

            justifyContent: 'center',
          }}
        >
          <StyledText
            variant="h4"
            style={{
              color: colors.typography.vampireBlack,
            }}
          >
            Roaster
          </StyledText>
          <StyledText
            variant="c1-m"
            style={{
              color: colors.typography.onyx,
            }}
          >
            The standup comedian who delivers sharp, witty roast with every
            reply
          </StyledText>
        </View>
        <Radio isSelected={false} />
      </View>
      <View
        style={{
          borderRadius: 12,
          backgroundColor: colors.common.white,
          paddingRight: 20,
          overflow: 'hidden',
          gap: 12,
          alignItems: 'center',
          flexDirection: 'row',
          borderWidth: 2,
          borderColor: colors.primary.yaleBlue,
        }}
      >
        <FastImage
          source={require('@images/ai-bot-screen/roast-image.webp')}
          style={{
            height: 100,
            aspectRatio: 112 / 100,
          }}
        />
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
          }}
        >
          <StyledText
            variant="h4"
            style={{
              color: colors.typography.vampireBlack,
            }}
          >
            Therapist
          </StyledText>
          <StyledText
            variant="c1-m"
            style={{
              color: colors.typography.onyx,
            }}
          >
            Get support and advice with our empathetic therapist
          </StyledText>
        </View>
        <Radio isSelected />
      </View>
    </View>
  );
};

export default PersonaSelectionSheet;
