import { borderWidths, colors, dimensions, GTMaruFont } from '@foundation';
import { StyleSheet } from 'react-native';

const DIVIDER_COLOR = '#5C616685';

const styles = StyleSheet.create({
  bottomContainer: {
    backgroundColor: colors.typography.vampireBlack,
    gap: 20,
    paddingBottom: dimensions[10],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  crossIcon: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.typography.onyx,
    borderRadius: dimensions[4],
    borderWidth: borderWidths.normal,
    height: dimensions[8],
    justifyContent: 'center',
    left: 20,
    position: 'absolute',
  },
  crown: {
    aspectRatio: 1,
    height: 60,
    marginBottom: dimensions[3],
  },
  crownIcon: {
    bottom: 1,
    height: 20,
    width: 16,
  },
  divider: {
    backgroundColor: DIVIDER_COLOR,
    height: '100%',
    width: 1,
  },
  gradient: {
    alignContent: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: dimensions[2],
    marginVertical: dimensions[4],
    paddingVertical: 4,
    width: '100%',
  },
  gradientOverlay: {
    alignItems: 'center',
    bottom: 0,
    position: 'absolute',
    width: '100%',
  },
  headerInside: {
    left: 0,
    position: 'absolute',
    right: 0,
  },
  headerTitle: {
    alignItems: 'center',
    height: dimensions[8],
    justifyContent: 'center',
    width: '100%',
  },
  headerWrapper: {
    flex: 1,
    width: '100%',
  },
  image: {
    flex: 1,
    width: '100%',
  },
  offText: {
    color: colors.common.white,
  },
  premiumText: {
    color: colors.semantics.cosmicYellowYellow_1,
  },
  welcomeOffer: {
    color: colors.divider.dividerGreenDiv,
    fontFamily: GTMaruFont.Medium,
    fontSize: 17,
    letterSpacing: 1.5,
    lineHeight: 24,
  },
  wrapper: {
    backgroundColor: colors.typography.vampireBlack,
    flex: 1,
  },
});

export default styles;
