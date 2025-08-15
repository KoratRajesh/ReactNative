import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const SHADOW_COLOR = '#82a6bf';

const styles = StyleSheet.create({
  badge: {
    borderRadius: borderRadii.full,
    bottom: -75,
    height: 120,
    position: 'absolute',
    width: 120,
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
    shadowColor: SHADOW_COLOR,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.32,
    shadowRadius: 8,
    width: '100%',
  },
  image: {
    aspectRatio: 107 / 114,
    borderColor: colors.background.tidalGreen,
    borderRadius: dimensions[6],
    borderWidth: dimensions[2],
    height: 228,
  },
  metaText: { marginTop: 60, textAlign: 'center' },
  progressWrapper: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderRadius: 40,
    flexDirection: 'row',
    gap: 8,
    padding: 8,
  },
  ringView: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  superlikeWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'center',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    width: '100%',
  },
  topHearts: {
    height: dimensions[18],
    position: 'absolute',
    width: Dimensions.get('screen').width,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[10],
  },
});

export default styles;
