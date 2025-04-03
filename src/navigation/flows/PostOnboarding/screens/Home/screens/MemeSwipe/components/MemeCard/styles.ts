import { Dimensions, StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';

const bg_color = 'rgba(0,0,0,0.80)';

const styles = StyleSheet.create({
  footerBlur: { flex: 1, width: '100%' },
  footerInfoView: {
    height: 68,
  },
  headerBlur: {
    alignItems: 'flex-end',
    flex: 1,
    paddingEnd: dimensions[3],
    paddingTop: dimensions[2.5],
  },
  headerInfoView: {
    height: 44,
  },
  memeImage: { flex: 1 },
  playLargeIcon: {
    height: 60,
    width: 60,
  },
  pressablePlay: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: bg_color,
    borderRadius: borderRadii.full,
    height: dimensions[11],
    justifyContent: 'center',
    left: Dimensions.get('screen').width / 2 - dimensions[11],
    position: 'absolute',
    zIndex: 1,
  },
  topGradient: {
    left: 10,
    position: 'absolute',
    top: 10,
  },
  trendingNowChip: {
    backgroundColor: colors.common.black + convertBase100ToHex(40),
    borderRadius: borderRadii.full,
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[0.5],
  },
  trendingNowText: {
    color: colors.background.tidalGreen,
  },
  wrapper: { flex: 1 },
});

export { styles };
