import { StyleSheet } from 'react-native';

import { gridSystem } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    alignItems: 'center',
    flex: 1,
  },
  innerWrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    width: '100%',
  },
  wrapper: {
    flex: 1,
    position: 'relative',
  },
});

export default styles;
