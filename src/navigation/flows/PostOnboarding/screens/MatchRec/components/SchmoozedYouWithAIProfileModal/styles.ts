import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const SHADOW_COLOR = '#82a6bf';

const styles = StyleSheet.create({
  aiImage: {
    borderColor: colors.greenShades.gShadesGreen_8,
    borderRadius: 20,
    borderWidth: 2,
    height: 40,
    left: -4,
    width: 40,
  },
  body: {
    gap: dimensions[12],
    paddingTop: dimensions[15],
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
  iconWrap: {
    alignSelf: 'center',
    flexDirection: 'row',
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.md,
    height: '100%',
  },
  imageHeaderWrap: {
    gap: dimensions[4],
  },
  imagesWrap: {
    height: dimensions[36],
  },
  infoText: { paddingHorizontal: dimensions[5], textAlign: 'center' },
  profilePic: {
    borderRadius: 20,
    height: 40,
    left: 4,
    width: 40,
  },
  topHearts: {
    height: dimensions[18],
    position: 'absolute',
    width: Dimensions.get('screen').width,
  },
  upsellWrap: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.greenShades.greenDull2,
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.normal,
    gap: dimensions[6],
    marginHorizontal: dimensions[5],
    padding: dimensions[3],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
