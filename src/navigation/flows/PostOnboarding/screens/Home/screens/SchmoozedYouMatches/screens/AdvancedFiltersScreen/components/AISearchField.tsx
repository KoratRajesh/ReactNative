import { ForwardIcon, StyledText, TextButton } from '@components';
import { StyleSheet, View } from 'react-native';

import { colors } from '@foundation';
import { SearchWithBlueSparkle } from '@components/oasis/Icon/Search/SearchIcon';

const AISearchField = ({ onPressSearch }: { onPressSearch: () => void }) => {
  return (
    <View style={styles.container}>
      <View style={styles.insideWrap}>
        <SearchWithBlueSparkle color={colors.primary.yaleBlue} size={20} />
        <View style={styles.titleWrap}>
          <StyledText>AI search</StyledText>
          <StyledText style={styles.infoText} variant="c1-m">
            Find your type in one search
          </StyledText>
        </View>
      </View>
      <TextButton
        icon={<ForwardIcon color={colors.primary.yaleBlue} />}
        iconPosition="right"
        label="Search"
        onPress={onPressSearch}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: 8,
  },
  infoText: {
    color: colors.typography.onyx,
  },
  insideWrap: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  titleWrap: {
    flex: 1,
    gap: 4,
  },
});
export default AISearchField;
