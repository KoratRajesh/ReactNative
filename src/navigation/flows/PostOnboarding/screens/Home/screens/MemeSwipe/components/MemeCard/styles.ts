import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  actionBar: {
    backgroundColor: colors.neumGrey1,
    flexDirection: 'row',
    gap: dimensions[4],
    padding: dimensions[4],
  },
  buttonContent: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  iconButtonWrapper: { aspectRatio: 1 / 1 },
  iconWrapper: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
});

export default styles;
