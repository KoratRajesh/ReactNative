import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');
const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 6 * smallW + 5 * gutter;
const gap = gutter;

const styles = StyleSheet.create({
  answer: {
    color: colors.typography.vampireBlack,
  },
  bioPromptWrapper: {
    height: undefined,
    maxWidth: Dimensions.get('window').width * 0.7,
  },
  bottomWrapper: {
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
  },
  compliment: { marginTop: dimensions[2] },
  info: { gap: dimensions[2] },
  prompt: { color: colors.typography.onyx },
  promptWrapper: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderColor: colors.monoVariants.chillGrey_2,
    borderRadius: borderRadii.md,
    borderWidth: borderWidths.thin,
    gap: dimensions[4],
    height: 267,
    justifyContent: 'center',
    marginRight: gap,
    padding: dimensions[4],
    width: itemWidth,
  },
  quoteImage: {
    height: dimensions[6],
    transform: [{ scaleX: -1 }],
    width: dimensions[8],
    zIndex: 2,
  },
  scrollWrapper: {
    alignItems: 'center',
    marginRight: 50,
    paddingLeft: gutter * 1 + 1 * smallW + 20,
    paddingRight: gutter + smallW + 20,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
  },
});

export default styles;
