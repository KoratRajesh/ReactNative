import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentContainerStyle: {
    gap: dimensions[1],
    paddingHorizontal: dimensions[11],
  },
  contentWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.md,
    flex: 1,
    gap: dimensions[3],
    paddingBottom: dimensions[5],
    paddingTop: dimensions[4],
  },
  crossButton: {
    alignItems: 'center',
    backgroundColor: colors.primary.yaleBlue,
    borderColor: colors.background.white,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    height: dimensions[6],
    justifyContent: 'center',
    position: 'absolute',
    right: 0,
    top: 0,
    width: dimensions[6],
  },
  header: {
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[4],
  },
  headerButton: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.xs,
    borderWidth: borderWidths.thin,
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
    padding: dimensions[2],
  },
  image: {
    borderRadius: borderRadii['sm'],
    flex: 1,
    overflow: 'hidden',
  },
  pin: { position: 'absolute', right: 8, top: 8 },
  playButton: {
    aspectRatio: 1,
    height: 32,
    position: 'absolute',
  },
  tile: {
    aspectRatio: 0.88,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['sm'],
    borderWidth: 1.2,
    marginRight: dimensions[3],
    overflow: 'hidden',
  },
  tileWrapper: {
    flex: 1,
    paddingTop: dimensions[2],
  },
  title: { color: colors.primary.yaleBlue },
});

export default styles;
