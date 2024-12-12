import { Radio, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { DatingGoals } from './types';

const DatingIntentionTile = ({
  goal,
  onPress,
  isSelected,
  isRadioSelection = false,
}: {
  goal: DatingGoals;
  onPress: () => void;
  isSelected?: boolean;
  isRadioSelection?: boolean;
}) => {
  return (
    <Pressable
      style={[styles.tileWrapper, isSelected ? styles.selectedTile : null]}
      onPress={onPress}
    >
      <View
        style={[
          styles.iconContainer,
          isSelected
            ? { backgroundColor: colors.greenShades.matchRecCard }
            : null,
        ]}
      >
        <StyledText>{goal.icon}</StyledText>
      </View>
      <View style={styles.textContainer}>
        <StyledText style={styles.titleTextWrapper} variant="b1-m">
          {goal.title}
        </StyledText>
        <StyledText style={styles.descriptionTextWrapper} variant="c1-m">
          {goal.description}
        </StyledText>
      </View>
      <Show when={isRadioSelection}>
        <Radio isSelected={isSelected} />
      </Show>
    </Pressable>
  );
};

export default DatingIntentionTile;
