import { dimensions, colors, GTMaruFont, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addContactWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.others.blueL5,
    borderColor: colors._newColors.primary.yaleBlue,
    borderRadius: 8,
    borderStyle: 'dashed',
    borderWidth: 1.6,
    flexDirection: 'row',
    gap: 12,
    padding: 8,
    width: '100%',
  },
  buttonWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderTopColor: colors._newColors.monoVariants.chillGrey_2,
    borderTopWidth: 1.2,
    paddingBottom: 28,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: 16,
  },
  crossWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors._newColors.common.black,
    borderRadius: 10,
    height: 20,
    justifyContent: 'center',
    width: 20,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingHorizontal: 20,
    width: '100%',
  },
  inputWrapper: {
    backgroundColor: colors._newColors.common.white,
    flex: 1,
    gap: 12,
    marginTop: 48,
    padding: 20,
    width: '100%',
  },
  nameInputWrapper: {
    fontFamily: GTMaruFont.Regular,
    fontSize: 14,
    letterSpacing: 0,
    lineHeight: 19,
  },
  nameWrapper: {
    alignContent: 'center',
    backgroundColor: colors._newColors.common.white,
    borderColor: colors._newColors.monoVariants.chillGrey_2,
    borderRadius: 8,
    borderWidth: 1.2,
    padding: 12,
  },
  phoneInputWrapper: {
    bottom: 2,

    flex: 1,
    fontFamily: GTMaruFont.Regular,
    fontSize: 14,
    letterSpacing: 0,
    lineHeight: 19,
  },
  phoneWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderColor: colors._newColors.monoVariants.chillGrey_2,
    borderRadius: 8,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
