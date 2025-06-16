import { StyleSheet } from 'react-native';

import { dimensions, gridSystem, colors, stroke } from '@foundation';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.divider.dividerBlueDiv,
    height: stroke['md'],
    marginHorizontal: dimensions[5],
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[5],
    justifyContent: 'space-between',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'relative',
  },
  image: {
    height: dimensions[4],
    transform: [{ rotate: '180deg' }],
    width: dimensions[4],
  },
  list: {
    gap: dimensions[10],
    paddingBottom: dimensions[8],
  },
  preferenceButtonText: {
    color: colors.primary.yaleBlue,
  },
  scrollWrapper: { gap: dimensions[6] },
  title: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
  },
});

export default styles;
