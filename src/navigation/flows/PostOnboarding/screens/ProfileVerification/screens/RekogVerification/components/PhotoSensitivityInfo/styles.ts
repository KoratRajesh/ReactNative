import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomSheetWrapper: {
    gap: dimensions[7],
    paddingHorizontal: dimensions[5],
  },
  brightnessIcon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  dangerIcon: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: dimensions[15],
  },
  info: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  infoIcon: {
    alignSelf: 'flex-start',
    transform: [{ scaleY: -1 }],
  },
  textCenter: { textAlign: 'center' },
  textOnyx: { color: colors.typography.onyx },
  textWrapper: {
    gap: 12,
  },
  title: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderRadius: 12,
    gap: 8,
    padding: 12,
  },
});

export default styles;
