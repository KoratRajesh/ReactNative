import { Radio, Show, StyledText } from '@components';
import { Pressable, View, ViewStyle } from 'react-native';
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
  const radioSelectionTileStyle: ViewStyle = isSelected
    ? styles.selectedRadioTile
    : styles.defaultRadioTile;
  const defaultTileStyle: ViewStyle = isSelected
    ? styles.selectedTile
    : styles.defaultTile;

  return (
    <Pressable
      style={[
        styles.tileWrapper,
        isRadioSelection ? radioSelectionTileStyle : defaultTileStyle,
      ]}
      onPress={onPress}
    >
      <View
        style={[
          styles.iconContainer,
          isSelected
            ? isRadioSelection
              ? null
              : styles.selectedTileIcon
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
