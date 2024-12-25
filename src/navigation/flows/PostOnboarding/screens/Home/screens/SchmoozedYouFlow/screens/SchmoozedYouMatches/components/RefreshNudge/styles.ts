import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  clock: {
    aspectRatio: 1,
    height: dimensions[8],
  },
  text: {
    flex: 1,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    elevation: 15,
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
});

export default styles;
