import { ForwardIcon, StyledText, TextButton } from '@components';
import { StyleSheet, View } from 'react-native';

const AISearchField = ({ onPressSearch }: { onPressSearch: () => void }) => {
  return (
    <View style={styles.container}>
      <View>
        <StyledText>AI Search</StyledText>
        <StyledText>Search all your profiles instantly</StyledText>
      </View>
      <TextButton
        icon={<ForwardIcon />}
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
    gap: 8,
  },
});
export default AISearchField;
