import { Divider, PlusIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { colors } from '@foundation';

const InterestCategorySection = ({
  categoryId,
  categoryName,
  title,
  items,
  selectedItems = [],
  onToggleItem,
  onAddCustom,
  showAddCustom = true,
}: Props) => {
  const isSelected = (itemId: number) =>
    selectedItems.some((item) => item.id === itemId);
  return (
    <View style={styles.categorySection}>
      <StyledText style={styles.categoryTitle} variant="b2-b">
        {title}
      </StyledText>
      <Divider color={colors.divider.dividerWhiteDiv} />
      <View style={styles.chipsContainer}>
        {items.map((item) => (
          <Pressable
            key={item.id}
            style={[styles.chip, isSelected(item.id) && styles.chipSelected]}
            onPress={() => onToggleItem(item)}
          >
            <StyledText
              variant="b2-m"
              style={[
                styles.chipText,
                isSelected(item.id) && styles.chipTextSelected,
              ]}
            >
              {item.displayName}
            </StyledText>
          </Pressable>
        ))}
        {showAddCustom ? (
          <Pressable
            style={styles.chipAddCustom}
            onPress={() => onAddCustom(categoryId, categoryName)}
          >
            <PlusIcon color={colors.primary.blueShadesBlue_4} size={16} />
            <StyledText style={styles.chipAddCustomText} variant="b2-m">
              Add your own
            </StyledText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
};

export default InterestCategorySection;
