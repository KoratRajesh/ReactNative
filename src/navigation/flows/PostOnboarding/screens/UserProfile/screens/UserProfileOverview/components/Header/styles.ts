import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';

const iconBg = '#D9D9D9';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black + convertBase100ToHex(60),
  },
  bookmarkIconWrap: {
    backgroundColor: iconBg,
    borderRadius: borderRadii.full,
    padding: dimensions[3],
    right: dimensions[7],
  },
  bookmarkInfoWrap: {
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderRadius: dimensions[3],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  colorBgView: {
    backgroundColor: colors.background.arcticBlue,
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  insideWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
  },
  rightIconsWrapper: {
    flexDirection: 'row',
    gap: dimensions[5],
  },
  screenWrap: {
    alignItems: 'flex-end',
    flex: 1,
    gap: dimensions[2],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[9],
  },
  screenWrap: {
    alignItems: 'flex-end',
    flex: 1,
    gap: dimensions[2],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[9],
  },
  tipWrapper: {
    alignSelf: 'flex-end',
    right: dimensions[12],
  },
  tipWrapper: {
    alignSelf: 'flex-end',
    right: dimensions[12],
  },
  wrapper: {
    left: 0,
    position: 'absolute',
    right: 0,
    zIndex: 2,
  },
});

export default styles;
