import { Dimensions, StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

// const SHADOW_COLOR = '#82a6bf';
const TEXT = '#0C6267';

const styles = StyleSheet.create({
  badge: {
    borderRadius: borderRadii.full,
    bottom: -57,
    height: 100,
    position: 'absolute',
    width: 100,
  },
  balanceText: { color: TEXT },
  body: { gap: dimensions[3] },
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
    // shadowColor: SHADOW_COLOR,
    // shadowOffset: {
    //   width: 0,
    //   height: 0,
    // },
    // shadowOpacity: 0.32,
    // shadowRadius: 8,
    width: '100%',
  },
  hitSlop: {
    bottom: dimensions[2],
    left: dimensions[2],
    right: dimensions[2],
    top: dimensions[2],
  },
  image: {
    aspectRatio: 107 / 114,
    borderColor: colors.background.tidalGreen,
    borderRadius: dimensions[7],
    borderWidth: dimensions[1],
    height: 228,
  },
  infoText: {
    color: colors.common.black,
    marginHorizontal: dimensions[5],
    marginTop: 80,
    textAlign: 'center',
  },
  ringView: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  supervibeBalance: {
    alignSelf: 'center',
    backgroundColor: colors.greenShades.matchRecCard,
    borderRadius: borderRadii.full,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  supervibeWrap: {
    gap: dimensions[4],
    marginTop: 'auto',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
  topHearts: {
    height: dimensions[18],
    position: 'absolute',
    width: Dimensions.get('screen').width,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[5],
  },
});

export default styles;
