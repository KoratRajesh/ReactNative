import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    borderTopLeftRadius: dimensions[4],
    borderTopRightRadius: dimensions[4],
    flex: 1,
    gap: dimensions[3],
    paddingBottom: dimensions[5],
    paddingTop: dimensions[3],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[4],
  },
  image: {
    borderRadius: borderRadii['sm'],
    flex: 1,
    overflow: 'hidden',
  },
  likeThumbIconWrap: {
    bottom: dimensions[3],
    position: 'absolute',
    right: dimensions[6.5],
  },
  pin: { position: 'absolute', right: 8, top: 8 },
  playButton: {
    aspectRatio: 1,
    height: 32,
    position: 'absolute',
  },
  tile: {
    aspectRatio: 0.75,
    borderRadius: borderRadii['sm'],
    marginRight: dimensions[3],
    overflow: 'hidden',
  },
  tileName: { color: colors.typography.onyx },
  tileWrapper: {
    flex: 1,
    gap: dimensions[2],
  },
  title: { color: colors.typography.vampireBlack },
  wrapperStyles: { height: dimensions[40] },
});

export default styles;
