import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  catBox: {
    bottom: -20,
    height: 138,
    left: (Dimensions.get('screen').width - 138) / 2,
    width: Dimensions.get('screen').width / 2,
  },
  infoWrap: { gap: dimensions[1], paddingHorizontal: 20 },
  subtitleText: { color: colors.typography.onyx, textAlign: 'center' },
  textWrapper: { flex: 1, gap: 12, paddingHorizontal: 20 },
  titleText: { color: colors.typography.vampireBlack, textAlign: 'center' },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
    top: 138 / 2,
  },
});

export default styles;
