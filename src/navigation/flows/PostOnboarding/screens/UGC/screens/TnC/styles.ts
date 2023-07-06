import { gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
});

export { styles };
