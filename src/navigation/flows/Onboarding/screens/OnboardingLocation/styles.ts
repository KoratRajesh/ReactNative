import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors._newColors.common.white,
    bottom: 0,
    gap: dimensions[3],
    left: 0,
    minHeight: dimensions[13],
    paddingBottom: dimensions[6],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[4],
    position: 'absolute',
    right: 0,
  },
  innerWrapper: {
    aspectRatio: 1 / 1.03,
    backgroundColor: colors._newColors.common.white,
    borderRadius: 20,
    overflow: 'hidden',
    width: '100%',
  },
  locationIcon: { aspectRatio: 1, height: 40 },
  locationInfoWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.others.blueL5,
    flexDirection: 'row',
    gap: 8,
    padding: 16,
  },
  wrapper: { flex: 1, gap: 24, paddingHorizontal: 20, paddingTop: 100 },
});

export default styles;
