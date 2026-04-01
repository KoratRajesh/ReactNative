import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';

const styles = StyleSheet.create({
  balance: { color: colors.primary.yaleBlue },
  bgOverlay: StyleSheet.absoluteFillObject,
  button: { borderRadius: borderRadii.full },
  buttonIcon: {
    aspectRatio: 1,
    width: 88,
  },
  buttonsRow: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[6],
    justifyContent: 'center',
  },
  buttonsWrapper: {
    flex: 1,
    gap: dimensions[5],
    width: '100%',
  },
  likeThisProfileText: {
    color: colors.primary.yaleBlue,
    fontFamily: GTMaruFont.Regular,
    fontSize: 10,
    letterSpacing: 1,
    lineHeight: 16,
  },
  matchRecButtonsRow: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[5],
    justifyContent: 'center',
  },
  reportProfileButton: {
    alignSelf: 'center',
    marginTop: 12,
    paddingHorizontal: 12,
  },
  reportProfileText: { color: colors.typography.onyx },
  supervibeBalance: {
    alignSelf: 'center',
    backgroundColor: colors.primary.blueShadesBlue_8,
    borderColor: colors.common.white,
    borderRadius: borderRadii.full,
    borderWidth: 2,
    height: 22,
    paddingHorizontal: 8,
    position: 'absolute',
    top: -6,
  },
  syButton: { aspectRatio: 140 / 80, height: 80 },
  syButtonIcon: {
    height: '100%',
    width: '100%',
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    paddingBottom: dimensions[8],
    paddingTop: dimensions[10],
  },
});

export default styles;
