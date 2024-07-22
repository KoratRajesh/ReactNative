import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  lock: { height: 24, width: 20 },
  lockWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    aspectRatio: 1,
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.full,
    padding: dimensions[4],
  },
  onyxText: { color: colors.typography.onyx },
  text: { textAlign: 'center' },

  textView: {
    flexDirection: 'column',
    gap: dimensions[1],
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    flex: 1,
    gap: dimensions[4],
    marginBottom: 20,
    marginTop: 60,
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
});

export default styles;
