import { StyleSheet } from 'react-native';
import { gridSystem } from '@foundation';

const styles = StyleSheet.create({
  buttonWrapper: {
    marginTop: 20,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  contentWrapper: {
    flex: 1,
  },
  recentsSectionWrapper: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
