import { ForwardIcon, StyledText, TextButton } from '@components';
import { StyleSheet, View } from 'react-native';

import { colors } from '@foundation';

const AISearchField = ({ onPressSearch }: { onPressSearch: () => void }) => {
  return (
    <View style={styles.container}>
      <View style={{ flex: 1 }}>
        <StyledText>AI search</StyledText>
        <StyledText
          variant="c1-m"
          style={{
            color: colors.typography.onyx,
          }}
        >
          Search all your profiles instantly
        </StyledText>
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
