import ChoiceTile from './ChoiceTile/ChoiceTile';
import FastImage from 'react-native-fast-image';
import { StyledText } from '@components';
import { View } from 'react-native';
import { colors } from '@foundation';

const CoachBottomSheet = ({
  onPressPickupLineOption,
  onPressAskMeAnything,
}) => {
  return (
    <View
      style={{
        width: '100%',

        alignItems: 'center',

        marginTop: 12,
      }}
    >
      <FastImage
        source={require('@images/ai-chat-assistant/genie-image.webp')}
        style={{
          width: '100%',
          aspectRatio: 1500 / 664,
        }}
      />
      <StyledText
        variant="h3"
        style={{
          bottom: 24,
        }}
      >
        Genie
      </StyledText>
      <StyledText
        variant="b2-m"
        style={{
          textAlign: 'center',
          color: colors.typography.onyx,
          marginBottom: 24,
          bottom: 12,
        }}
      >
        Need a conversation starter? Ask genie for help
      </StyledText>
      {/* <ChoiceTile text={'Ask me anything'} onPress={onPressAskMeAnything} /> */}
      <ChoiceTile
        hasInputOption={false}
        text={'Give me a pickup line'}
        onPress={onPressPickupLineOption}
      />
      <ChoiceTile
        hasInputOption
        text={'Ask me anything'}
        onPress={onPressAskMeAnything}
      />
    </View>
  );
};

export default CoachBottomSheet;
