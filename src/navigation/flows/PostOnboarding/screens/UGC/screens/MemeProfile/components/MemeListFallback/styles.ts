import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  catBox: {
    alignSelf: 'center',
    aspectRatio: 166 / 138,
    height: 138,
  },
  infoWrap: { gap: dimensions[1], paddingHorizontal: 20 },
  subtitleText: { color: colors.typography.onyx, textAlign: 'center' },
  textWrapper: { flex: 1, gap: 12, paddingHorizontal: 20 },
  titleText: { color: colors.typography.vampireBlack, textAlign: 'center' },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
  },
});

export default styles;
