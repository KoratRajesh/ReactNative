import { AnalyticsManager, EventEnum } from '@managers';
import { Pressable, View } from 'react-native';
import { Radio, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import FastImage from '@d11/react-native-fast-image';
import camelize from 'camelize';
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

  console.log('currentPersona', camelize(currentPersona));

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
      <PersonaTile
        botType="roast"
        currentPersona={currentPersona}
        data={data}
        description="The AI behaves like a standup comedian designed to roast you"
        heading="Roast AI"
        onPressTile={onPressTile}
      />
      <PersonaTile
        botType="rant"
        currentPersona={currentPersona}
        data={data}
        description="This is your personal diary so share your deepest secrets and see what it shares back"
        heading="Rant AI"
        onPressTile={onPressTile}
      />
      <PersonaTile
        botType="sexualWellness"
        currentPersona={currentPersona}
        data={data}
        description="Honest answers to everything you’ve been curious or shy to ask"
        heading="Sex Ed AI"
        onPressTile={onPressTile}
      />
    </View>
  );
};

const PersonaTile = ({
  currentPersona,
  onPressTile,
  data,
  heading,
  description,
  botType,
}) => {
  return (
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
          currentPersona === botType
            ? colors.primary.yaleBlue
            : colors.divider.dividerWhiteDiv,
      }}
      onPress={() => onPressTile(botType)}
    >
      <FastImage
        source={{
          uri: data?.chatroomDetails.chatroomMeta[botType]?.image,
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
          {heading}
        </StyledText>
        <StyledText
          variant="c1-m"
          style={{
            color: colors.typography.onyx,
          }}
        >
          {description}
        </StyledText>
      </View>
      <Radio isSelected={currentPersona === botType} />
    </Pressable>
  );
};

export default PersonaSelectionSheet;
