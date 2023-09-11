import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const TITLE_COLOR = '#587B92';

const styles = StyleSheet.create({
  doge: {
    aspectRatio: 1 / 1,
    height: dimensions[13],
  },
  footerCard: {
    gap: dimensions[3],
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[6],
  },
  footerDoodle: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.7,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[5],
    justifyContent: 'space-between',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'relative',
  },
  innerScrollWrapper: { gap: dimensions[6] },
  scrollWrapper: { gap: dimensions[20] },
  title: { color: TITLE_COLOR },
  titleAlign: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },

  wrapper: {
    flex: 1,
    gap: dimensions[4],
    position: 'relative',
  },
});

export default styles;
