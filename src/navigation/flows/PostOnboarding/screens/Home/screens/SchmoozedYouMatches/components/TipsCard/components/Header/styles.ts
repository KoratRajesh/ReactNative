import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  headerDivider: {
    backgroundColor: colors.paleBlue,
    bottom: '50%',
    left: '10%',
    maxWidth: 180,
    position: 'absolute',
  },
  icon: {
    aspectRatio: 1,
    height: dimensions[4.5],
  },
  iconRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  iconWrapper: {
    aspectRatio: 1,
    backgroundColor: colors.white,
    borderRadius: borderRadii.full,
    height: dimensions[6],
    padding: 3,
  },
  itemWrapper: {
    alignItems: 'center',
    gap: 4,
  },
  text: { color: colors.onyxBlue, textAlign: 'center' },
  wrapper: {
    gap: dimensions[3],
  },
});

export default styles;
