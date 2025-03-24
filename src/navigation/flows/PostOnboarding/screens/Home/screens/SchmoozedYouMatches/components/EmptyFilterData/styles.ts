import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrap: { width: '100%' },
  catBox: {
    alignSelf: 'center',
    aspectRatio: 166 / 142,
    height: 142,
  },
  infoWrap: { gap: dimensions[2] },
  insideWrap: { gap: dimensions[3] },
  subtitleText: { color: colors.typography.onyx, textAlign: 'center' },
  titleText: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[6],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
