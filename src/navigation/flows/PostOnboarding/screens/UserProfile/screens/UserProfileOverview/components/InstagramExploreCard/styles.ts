import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 4,
    paddingVertical: dimensions[3],
  },
  footerWrap: {
    alignItems: 'center',
  },
  icon: {
    aspectRatio: 1,
    position: 'absolute',
    right: 4,
    top: 4,
    width: 24,
  },
  image: { flex: 1 },
  imageWrapper: {
    aspectRatio: 2 / 3,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.xs,
    borderWidth: borderWidths.thin,
    height: 120,
    marginRight: 8,
    overflow: 'hidden',
  },
  insideWrapper: {
    backgroundColor: colors.background.white,
  },
  instaIcon: {
    aspectRatio: 1,
    height: 16,
  },
  lastImageStyles: {
    paddingRight: 8,
  },
  leftOverlay: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    top: 0,
    width: dimensions[7],
  },
  linearGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  postsWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
    paddingVertical: dimensions[4],
  },
  rightOverlay: {
    bottom: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    width: dimensions[7],
  },
  stories: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 60,
  },
  storiesWrapper: {
    flexDirection: 'column',
    gap: dimensions[1],
    marginHorizontal: dimensions[4],
  },
  title: {
    color: colors.typography.vampireBlack,
    paddingLeft: dimensions[5],
  },
  wrapper: {
    gap: dimensions[3],
  },
});

export default styles;
