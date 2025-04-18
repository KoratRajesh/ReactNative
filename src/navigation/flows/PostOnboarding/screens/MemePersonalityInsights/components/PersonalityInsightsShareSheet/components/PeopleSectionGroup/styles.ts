import { dimensions, gridSystem } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    paddingBottom: dimensions[0],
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
