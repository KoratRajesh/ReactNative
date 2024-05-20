import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'absolute',
    width: '100%',
  },
  image: {
    flex: 1,
    width: '100%',
  },
  mediaWrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  wrapper: {
    backgroundColor: colors._newColors.typography.vampireBlack,
    flex: 1,
    gap: dimensions[2.5],
  },
});

export default styles;
