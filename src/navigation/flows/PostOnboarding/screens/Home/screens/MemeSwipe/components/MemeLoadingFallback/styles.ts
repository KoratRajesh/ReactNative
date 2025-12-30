import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: {
    borderRadius: borderRadii.sm,
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  bulbIcon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  highlightText: {
    backgroundColor: colors.background.tidalGreen,
    color: colors.primary.blueShadesBlue_4,
  },
  infoInsideWrap: {
    backgroundColor: colors.background.arcticBlue,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  infoWrapper: {
    alignItems: 'center',
    left: dimensions[5],
    position: 'absolute',
    right: dimensions[5],
    top: dimensions[6],
  },
  lottie: {
    alignSelf: 'center',
    aspectRatio: 1,
    paddingHorizontal: dimensions[2],
    width: '100%',
  },
  wrapper: {
    borderColor: colors.typography.blueDisabled,
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.thin,
    flex: 1,
    justifyContent: 'center',
    marginHorizontal: dimensions[2],
    overflow: 'hidden',
    paddingHorizontal: dimensions[2],
  },
});

export default styles;
