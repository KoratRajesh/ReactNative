import { colors, dimensions } from '@foundation';
import { DesignSystem } from '@utils';
import { Dimensions, StyleSheet } from 'react-native';
const screenWidth = Dimensions.get('screen').width;
const designSystem = new DesignSystem();
const gutter = designSystem.gutter;
const width = designSystem.calculateWidthByColumns(20, 6, screenWidth);
const styles = StyleSheet.create({
  answer: { color: colors._newColors.typography.onyx },
  bottomWrapper: {
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
  },
  compliment: { marginTop: dimensions[2] },
  promptWrapper: {
    aspectRatio: 1,
    backgroundColor: colors._newColors.monoVariants.chillGrey_2,
    borderRadius: dimensions[3],
    flexDirection: 'column',
    gap: dimensions[3],
    justifyContent: 'center',
    padding: dimensions[4],
    width,
  },
  quoteImage: {
    height: dimensions[6],
    transform: [{ scaleX: -1 }],
    width: dimensions[8],
    zIndex: 2,
  },
  scrollWrapper: {
    alignItems: 'center',
    gap: gutter,
    marginRight: 50,
    paddingLeft: 50,
    paddingRight: 50,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
  },
});

export default styles;
