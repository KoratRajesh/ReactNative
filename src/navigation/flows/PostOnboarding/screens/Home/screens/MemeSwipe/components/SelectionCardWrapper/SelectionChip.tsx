import { StyledText } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { memo } from 'react';
import { Pressable, StyleSheet, StyleProp, ViewStyle } from 'react-native';

interface SelectionChipProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

const SelectionChip = ({
  label,
  isSelected,
  onPress,
  style,
}: SelectionChipProps) => {
  return (
    <Pressable
      hitSlop={dimensions[1]}
      style={[
        styles.container,
        {
          borderColor: isSelected
            ? colors.background.tidalGreen
            : colors.common.white_8,
        },
        style,
      ]}
      onPress={onPress}
    >
      <StyledText
        variant="b2"
        style={{
          color: isSelected
            ? colors.background.tidalGreen
            : colors.typography.typoWhite,
        }}
      >
        {label}
      </StyledText>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.common.white_8,
    borderRadius: borderRadii.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2.5],
    paddingVertical: dimensions[2],
  },
});

export default memo(SelectionChip);
