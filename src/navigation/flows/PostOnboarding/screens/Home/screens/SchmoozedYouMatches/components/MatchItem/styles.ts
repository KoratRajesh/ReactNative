import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const imageWidth = (Dimensions.get('screen').width - 57) / 2;
const aspectRatio = 159 / 233;
const styles = StyleSheet.create({
  activeIndicator: {
    alignItems: 'center',
    backgroundColor: colors.semantics.aquaGreenGreen_2,
    borderRadius: borderRadii.full,
    justifyContent: 'center',
    padding: 3,
  },
  activeIndicatorDot: {
    aspectRatio: 1,
    backgroundColor: colors.semantics.aquaGreen,
    borderRadius: borderRadii.full,
    height: 5,
  },
  activeTag: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: 20,
    borderWidth: 0.8,
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: dimensions[1],
    paddingVertical: 2,
    position: 'absolute',
    right: 8,
    top: 8,
  },
  activeText: { color: colors.semantics.aquaGreen },
  animatedWrapper: {
    aspectRatio,
    flex: 1,
    overflow: 'hidden',
    width: imageWidth,
  },

  bottomRadius: {
    borderBottomLeftRadius: dimensions[3],
    borderBottomRightRadius: dimensions[3],
    overflow: 'hidden',
  },
  insideWrap: {
    borderRadius: borderRadii.sm,
    flex: 1,
    overflow: 'hidden',
  },
  matchActionWrapper: {
    width: imageWidth,
  },
  matchMakerTag: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    paddingHorizontal: 6,
    paddingVertical: 4,
    position: 'absolute',
    right: 8,
    top: 8,
  },
  media: {
    flex: 1,
    width: '100%',
  },
  metaDataWrapper: {
    aspectRatio,
    position: 'absolute',
    width: imageWidth,
  },
  recentMatchIndicator: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.full,
    borderWidth: 0.8,
    paddingHorizontal: 3,
    position: 'absolute',
    right: 8,
    top: 8,
  },
  recentText: { color: colors.primary.blueShadesBlue_4 },
  topRadius: {
    borderTopLeftRadius: dimensions[3],
    borderTopRightRadius: dimensions[3],
    overflow: 'hidden',
  },
  wrapper: {
    aspectRatio,
    backgroundColor: colors.common.white,
    borderRadius: dimensions[3],
    marginLeft: dimensions[4],
    marginVertical: dimensions[2],
    width: imageWidth,
  },
});

export default styles;
