import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  clock: {
    aspectRatio: 1,
    height: dimensions[10],
  },
  text: {
    flex: 1,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    elevation: 5,
    flexDirection: 'row',
    gap: dimensions[1],
    paddingLeft: dimensions[1],
    paddingRight: dimensions[4],
    paddingVertical: dimensions[3],
    shadowColor: colors.common.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.8,
    shadowRadius: 1,
  },
});

export default styles;
