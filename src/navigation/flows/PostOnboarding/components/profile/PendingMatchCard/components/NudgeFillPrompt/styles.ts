import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  complimentButton: {
    aspectRatio: 1,
    height: dimensions[3],
  },
  complimentText: {
    color: colors.background.white,
    flex: 1,
  },
  complimentView: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  topNotchView: {
    height: 20,
  },
  topNotchWrapper: {
    backgroundColor: colors.typography.vampireBlack,
    marginTop: -8,
    zIndex: -1,
  },
  wrapper: {
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
});

export default styles;
