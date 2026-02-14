import { StyledText } from '@components';
import { Pressable, StyleSheet, View } from 'react-native';

import { borderRadii, colors } from '@foundation';
import { SearchWithBlueSparkle } from '@components/oasis/Icon/Search/SearchIcon';
import FastImage from '@d11/react-native-fast-image';

const AISearchField = ({ onPressSearch }: { onPressSearch: () => void }) => {
  return (
    <View style={styles.container}>
      <View style={styles.insideWrap}>
        <FastImage
          source={require('@images/common/ai_search.webp')}
          style={styles.aiImage}
        />
        <View style={styles.titleWrap}>
          <StyledText>Match search</StyledText>
          <StyledText style={styles.infoText} variant="b2-m">
            Find your type in one search
          </StyledText>
        </View>
      </View>
      <Pressable style={styles.searchButton} onPress={onPressSearch}>
        <View style={{ marginLeft: -16 }}>
          <SearchWithBlueSparkle color={colors.primary.yaleBlue} size={16} />
        </View>
        <StyledText style={styles.searchText}>Search</StyledText>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  aiImage: { aspectRatio: 1, height: 20 },
  container: {
    flex: 1,
    gap: 16,
  },
  infoText: {
    color: colors.typography.onyx,
  },
  insideWrap: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  searchButton: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    paddingVertical: 10,
  },
  searchText: {
    color: colors.primary.blueShadesBlue_3,
  },
  titleWrap: {
    flex: 1,
    gap: 4,
  },
});
export default AISearchField;
