import { MagicWandIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { Props } from './types';
import styles from './styles';
import { ScrollView } from 'react-native-gesture-handler';
import { colors } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import { ActionType } from '../Genie/types';
import { useEffect } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const AskAIChatNudge = ({ onPressSuggetion, pronoun }: Props) => {
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Dating Coach V2 Nudge Appeared',
      properties: {
        options: ['start_a_conversation', 'personalise_a_text'],
      },
    });
  }, []);

  const onPress = (text: ActionType) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Dating Coach V2 Nudge Clicked',
      properties: {
        options: ['start_a_conversation', 'personalise_a_text'],
        value:
          text === ActionType.START_CONVERSATION
            ? 'start_a_conversation'
            : 'personalise_a_text',
      },
    });
    onPressSuggetion(text);
  };

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.title} variant="b2-m">
        Make a great first impression
      </StyledText>
      <ScrollView
        horizontal
        contentContainerStyle={styles.scrollview}
        showsHorizontalScrollIndicator={false}
      >
        <SuggetionOptionChip
          title="Start a conversation"
          onPress={() => onPress(ActionType.START_CONVERSATION)}
        />
        <SuggetionOptionChip
          title={`Personalize text for ${pronoun}`}
          onPress={() => onPress(ActionType.PERSONALIZE_TEXT)}
        />
      </ScrollView>
    </View>
  );
};

const SuggetionOptionChip = ({
  title,
  onPress,
}: {
  title: string;
  onPress: () => void;
}) => {
  return (
    <Pressable key={title} style={styles.chipWrapper} onPress={onPress}>
      <LinearGradient
        colors={['#F0FFFD', '#F0FDE3']}
        end={{ x: 0, y: 0 }}
        start={{ x: 1, y: 0 }}
        style={styles.bgGradient}
      />

      <MagicWandIcon
        fillColor={colors.primary.yaleBlue}
        strokeColor={colors.primary.yaleBlue}
      />
      <StyledText style={styles.chipTitle} variant="b2-m">
        {title}
      </StyledText>
    </Pressable>
  );
};

export default AskAIChatNudge;
