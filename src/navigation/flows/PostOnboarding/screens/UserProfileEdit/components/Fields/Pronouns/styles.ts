import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  menuWrapper: { paddingTop: dimensions[4] },
  optionsWrapper: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  wrapper: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
  },
});

export default styles;
