import { MagicWandIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { Props } from './types';
import styles from './styles';
import { ScrollView } from 'react-native-gesture-handler';
import { colors } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import { ActionType } from '../Genie/types';

const AskAIChatNudge = ({ onPressSuggetion, pronoun }: Props) => {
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
          onPress={() => onPressSuggetion(ActionType.START_CONVERSATION)}
        />
        <SuggetionOptionChip
          title={`Personalize text for ${pronoun}`}
          onPress={() => onPressSuggetion(ActionType.PERSONALIZE_TEXT)}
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
