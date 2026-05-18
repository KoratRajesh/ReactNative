import { StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
import { PiFilterCategory } from '../../screens/PersonalityInsightsHome/types';
import { InsightFilter } from '../PiFiltersList/types';

interface Props {
  onSelectOption: (option: InsightFilter) => void;
}

const mapCategoryToFilter = (category: PiFilterCategory): InsightFilter => {
  switch (category) {
    case PiFilterCategory.NotReviewed:
      return 'To review';
    case PiFilterCategory.Relatable:
      return 'That’s me';
    case PiFilterCategory.AddedToProfile:
      return 'Visible on profile';
    default:
      return 'All';
  }
};

const PIFilterOptionSheet = ({ onSelectOption }: Props) => {
  const options = [
    { title: 'To review', key: PiFilterCategory.NotReviewed },
    { title: 'That’s me', key: PiFilterCategory.Relatable },
    { title: 'Visible on profile', key: PiFilterCategory.AddedToProfile },
  ];
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.infoText} variant="b-ultra">
        Filter the Matchmaker insights
      </StyledText>
      {options.map((item, index) => (
        <Pressable
          key={item.key}
          style={[styles.option, index + 1 < options.length && styles.border]}
          onPress={() => onSelectOption(mapCategoryToFilter(item.key))}
        >
          <StyledText style={styles.optionText}>{item.title}</StyledText>
        </Pressable>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  border: {
    borderBottomWidth: 1.2,
    borderColor: colors.common.white_11,
  },
  infoText: {
    color: colors.typography.typoSecondary,
    paddingBottom: dimensions[6],
    zIndex: 1,
  },
  option: {
    paddingVertical: 14,
  },
  optionText: {
    alignItems: 'center',
    color: colors.common.white,
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
});

export default PIFilterOptionSheet;
