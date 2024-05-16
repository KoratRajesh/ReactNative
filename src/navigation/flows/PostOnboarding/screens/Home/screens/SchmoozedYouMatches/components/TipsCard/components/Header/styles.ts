import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  headerDivider: {
    bottom: '50%',
    left: '10%',
    position: 'absolute',
    width: 180,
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
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii.full,
    height: dimensions[6],
    padding: 3,
  },
  itemWrapper: {
    alignItems: 'center',
    gap: 4,
  },
  text: { color: colors._newColors.typography.onyx, textAlign: 'center' },
  wrapper: {
    alignSelf: 'center',
    gap: dimensions[3],
  },
});

export default styles;
