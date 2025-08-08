import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const SHADOW_COLOR = '#82a6bf';

const styles = StyleSheet.create({
  arcWrap: {
    height: dimensions[14],
    width: '100%',
  },
  cardTopWrap: {
    gap: 12,
    height: '46%',
    justifyContent: 'flex-end',
    width: '100%',
  },
  closeButton: {
    bottom: 14,
    left: 20,
    position: 'absolute',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
    transform: [{ rotate: '180deg' }],
  },
  gradientText: {
    overflow: 'visible',
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors.background.arcticBlue,
    elevation: 4,
    flexDirection: 'row',
    gap: dimensions[3],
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
  headerEmptyImage: {
    bottom: 28,
    height: dimensions[40],
  },
  headerImage: {
    height: dimensions[15],
  },
  headingWrapper: {
    flex: 1,
  },
  infoHeader: {
    gap: dimensions[3],
    paddingBottom: dimensions[2],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  infoHeaderText: { color: colors.typography.onyx, textAlign: 'center' },
  infoText: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  infoWrap: {
    gap: dimensions[7],
    height: '56%',
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
  introducing: {
    color: colors.typography.blueDisabled_2,
    textAlign: 'center',
  },
  listSeparator: { height: 24 },
  listWrap: {
    paddingHorizontal: dimensions[5],
  },
  profileImage: {
    height: '100%',
    width: '100%',
  },
  shortcutCenterLogo: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderColor: colors.background.arcticBlue,
    borderRadius: 24,
    borderWidth: 6,
    bottom: -24,
    height: dimensions[22],
    position: 'absolute',
  },
  titleInfo: { gap: 12, width: '100%' },
  topGradientBg: StyleSheet.absoluteFillObject,
  wrapper: {
    flex: 1,
  },
});

export default styles;
