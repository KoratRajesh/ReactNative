import { ForwardIcon, StyledText, TextButton } from '@components';
import { StyleSheet, View } from 'react-native';

import { colors } from '@foundation';
import { SearchWithBlueSparkle } from '@components/oasis/Icon/Search/SearchIcon';

const AISearchField = ({ onPressSearch }: { onPressSearch: () => void }) => {
  return (
    <View style={styles.container}>
      <View style={{ flex: 1, flexDirection: 'row', gap: 8 }}>
        <SearchWithBlueSparkle color={colors.primary.yaleBlue} size={20} />
        <View style={{ flex: 1, gap: 4 }}>
          <StyledText>AI search</StyledText>
          <StyledText
            variant="c1-m"
            style={{
              color: colors.typography.onyx,
            }}
          >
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
});
export default AISearchField;
