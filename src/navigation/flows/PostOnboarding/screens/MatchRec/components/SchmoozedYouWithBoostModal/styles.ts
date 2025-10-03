import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const SHADOW_COLOR = '#82a6bf';

const care1BG = '#D2E49B';
const care2BG = '#D2E49B';

const styles = StyleSheet.create({
  bgImage1: {
    aspectRatio: 1,
    backgroundColor: care1BG,
    borderColor: colors.background.tidalGreen,
    borderRadius: borderRadii.md,
    borderWidth: 4,
    height: dimensions[27],
    position: 'absolute',
    top: 0,
  },
  bgImage2: {
    aspectRatio: 1,
    backgroundColor: care2BG,
    borderColor: colors.background.tidalGreen,
    borderRadius: borderRadii.md,
    borderWidth: 4,
    height: dimensions[31],
    position: 'absolute',
    top: 20,
  },
  body: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[12],
    paddingTop: dimensions[15],
  },
  boostFirstImage: {
    borderRadius: 20,
    height: 40,
    left: 4,
    width: 40,
  },
  boostImageWrap: {
    alignSelf: 'center',
    flexDirection: 'row',
  },
  boostInfo: { textAlign: 'center' },
  boostSecondImage: {
    borderColor: colors.monoVariants.chillGrey_1,
    borderRadius: 20,
    borderWidth: 1.2,
    height: 40,
    left: -4,
    width: 40,
  },
  boostUpsellWrap: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.greenShades.greenDull2,
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.normal,
    gap: dimensions[6],
    marginHorizontal: dimensions[5],
    padding: dimensions[3],
  },
  closeButton: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.greenDull2,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thick,
    bottom: 6,
    left: 20,
    padding: 6,
    position: 'absolute',
  },
  headerWrapper: {
    alignItems: 'center',
    elevation: 4,
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'center',
    minHeight: dimensions[8],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[8],
    shadowColor: SHADOW_COLOR,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.32,
    shadowRadius: 8,
    width: '100%',
  },
  heartsImage: {
    flex: 1,
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderColor: colors.background.tidalGreen,
    borderRadius: borderRadii.md,
    borderWidth: 4,
    bottom: 0,
    height: dimensions[36],
    position: 'absolute',
  },
  imageHeaderWrap: {
    gap: dimensions[4],
    justifyContent: 'center',
  },
  imagesWrap: {
    alignItems: 'center',
    height: dimensions[46],
  },
  infoText: { alignItems: 'center' },
  topHearts: {
    height: dimensions[18],
    position: 'absolute',
    width: Dimensions.get('screen').width,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
