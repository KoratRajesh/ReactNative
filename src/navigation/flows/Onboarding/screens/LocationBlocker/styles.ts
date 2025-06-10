import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: {
    aspectRatio: 1,
    width: dimensions[20],
  },
  innerWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: dimensions[4],
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  outlinedText: { alignSelf: 'center' },
  platform: {
    aspectRatio: 1,
    height: 40,
  },
  platformList: {
    flexDirection: 'row',
    gap: dimensions[6],
    justifyContent: 'center',
  },
  section: {
    gap: dimensions[3],
  },
  text: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  topTitle: {
    left: 0,
    position: 'absolute',
    right: 0,
  },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
