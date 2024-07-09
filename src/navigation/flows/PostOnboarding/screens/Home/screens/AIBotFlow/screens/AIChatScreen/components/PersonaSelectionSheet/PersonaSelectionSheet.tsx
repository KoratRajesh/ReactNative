import { Pressable, View } from 'react-native';
import { Radio, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import FastImage from 'react-native-fast-image';
import { useAIBotFeatureQuery } from '@hooks';

const PersonaSelectionSheet = ({ currentPersona, onChangePersona }) => {
  const onPressTile = (persona) => {
    if (persona !== currentPersona) {
      onChangePersona(persona);
    }
  };

  const { data } = useAIBotFeatureQuery({});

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
      <StyledText variant="h3">Set the personality of Schmooze AI</StyledText>
      <Pressable
        style={{
          borderRadius: 12,
          backgroundColor: colors.common.white,
          paddingHorizontal: 20,
          paddingVertical: 12,
          overflow: 'hidden',
          gap: 12,
          alignItems: 'center',
          flexDirection: 'row',
          borderColor:
            currentPersona === 'roast'
              ? colors.primary.yaleBlue
              : colors.others.blueL3,
          borderWidth: 2,
        }}
        onPress={() => onPressTile('roast')}
      >
        <FastImage
          source={{
            uri: data?.chatroomDetails.chatroomMeta['roast']?.image,
          }}
          style={{
            height: 52,
            aspectRatio: 1,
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
        <Radio isSelected={currentPersona === 'roast'} />
      </Pressable>
      <Pressable
        style={{
          borderRadius: 12,
          backgroundColor: colors.common.white,

          paddingVertical: 12,
          paddingHorizontal: 20,
          overflow: 'hidden',
          gap: 12,
          alignItems: 'center',
          flexDirection: 'row',
          borderWidth: 2,
          borderColor:
            currentPersona === 'rant'
              ? colors.primary.yaleBlue
              : colors.others.blueL3,
        }}
        onPress={() => onPressTile('rant')}
      >
        <FastImage
          source={{
            uri: data?.chatroomDetails.chatroomMeta['rant']?.image,
          }}
          style={{
            height: 52,
            aspectRatio: 1,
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
        <Radio isSelected={currentPersona === 'rant'} />
      </Pressable>
    </View>
  );
};

export default PersonaSelectionSheet;
