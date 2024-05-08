import { colors, dimensions } from '@foundation';
import { DesignSystem } from '@utils';
import { Dimensions, StyleSheet } from 'react-native';
const screenWidth = Dimensions.get('screen').width;
const designSystem = new DesignSystem();
const gutter = designSystem.gutter;
const width = designSystem.calculateWidthByColumns(20, 6, screenWidth);
const styles = StyleSheet.create({
  answer: { color: colors.onyxBlue },
  bottomWrapper: {
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
  },
  compliment: { marginTop: dimensions[2] },
  promptWrapper: {
    aspectRatio: 1,
    backgroundColor: colors.chillGrey2,
    borderRadius: dimensions[3],
    flexDirection: 'column',

    justifyContent: 'center',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
    width,
  },
  quoteImage: {
    height: dimensions[6],
    position: 'absolute',
    right: dimensions[4],
    top: -dimensions[2.5],
    width: dimensions[8],
    zIndex: 2,
  },
  scrollWrapper: {
    alignItems: 'center',
    gap: gutter,
    marginRight: 50,
    paddingLeft: 50,
    paddingRight: 50,
    paddingTop: 10,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
    paddingTop: 20,
  },
});

export default styles;
