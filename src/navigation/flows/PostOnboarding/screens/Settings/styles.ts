import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  bottomContainer: {
    alignItems: 'center',
    paddingTop: dimensions[8],
  },
  footer: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: dimensions[4],
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[5],
    justifyContent: 'space-between',
    position: 'relative',
  },
  logo: {
    alignSelf: 'center',
    aspectRatio: 1 / 1,
    height: dimensions[24],
    position: 'relative',
    width: dimensions[24],
  },
  scrollWrapper: { gap: dimensions[6] },
  titleAlign: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'relative',
  },
});

export default styles;
