import { AnalyticsManager, EventEnum } from '@managers';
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
    AnalyticsManager.logEvent({
      eventName: 'Change Persona',
      eventType: EventEnum.AIChatScreen,
      properties: { new_persona: persona, old_persona: currentPersona },
    });
  };

  const { data } = useAIBotFeatureQuery({});

  return (
    <View
      style={{
        gap: 20,
        alignContent: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginTop: 12,
      }}
    >
      <FastImage
        source={require('@images/ai-bot-screen/ai-bot-icon.webp')}
        style={{
          height: dimensions[20],
          width: dimensions[20],
          overflow: 'visible',
        }}
      >
        <View
          style={{
            position: 'absolute',
            bottom: -14,
            alignSelf: 'center',
            backgroundColor: colors.semantics.cosmicYellowYellow_1,
            padding: 4,
            borderRadius: 16,
          }}
        >
          <StyledText variant="c1-m">BETA</StyledText>
        </View>
      </FastImage>
      <StyledText
        variant="h3"
        style={{
          textAlign: 'center',
        }}
      >
        Set the personality of Schmooze AI
      </StyledText>
      <Pressable
        style={{
          borderRadius: 12,
          backgroundColor: colors.common.white,
          paddingHorizontal: 12,
          paddingVertical: 12,
          overflow: 'hidden',
          gap: 12,
          alignItems: 'center',
          flexDirection: 'row',
          borderColor:
            currentPersona === 'roast'
              ? colors.primary.yaleBlue
              : colors.divider.dividerWhiteDiv,
          borderWidth: 1.2,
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
            gap: 4,
            justifyContent: 'center',
          }}
        >
          <StyledText
            variant="h4"
            style={{
              color: colors.typography.vampireBlack,
            }}
          >
            Roast AI
          </StyledText>
          <StyledText
            variant="c1-m"
            style={{
              color: colors.typography.onyx,
            }}
          >
            The AI behaves like a standup comedian designed to roast you
          </StyledText>
        </View>
        <Radio isSelected={currentPersona === 'roast'} />
      </Pressable>
      <Pressable
        style={{
          borderRadius: 12,
          backgroundColor: colors.common.white,

          paddingVertical: 12,
          paddingHorizontal: 12,
          overflow: 'hidden',
          gap: 12,
          alignItems: 'center',
          flexDirection: 'row',
          borderWidth: 1.2,
          borderColor:
            currentPersona === 'rant'
              ? colors.primary.yaleBlue
              : colors.divider.dividerWhiteDiv,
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
            gap: 4,
            justifyContent: 'center',
          }}
        >
          <StyledText
            variant="h4"
            style={{
              color: colors.typography.vampireBlack,
            }}
          >
            Rant AI
          </StyledText>
          <StyledText
            variant="c1-m"
            style={{
              color: colors.typography.onyx,
            }}
          >
            This is your personal diary so share your deepest secrets and see
            what it shares back
          </StyledText>
        </View>
        <Radio isSelected={currentPersona === 'rant'} />
      </Pressable>
    </View>
  );
};

export default PersonaSelectionSheet;
