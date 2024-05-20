import { GTMaruFont, colors } from '@foundation';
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
    padding: 12,
  },
  callIcon: {
    height: 12,
    width: 12,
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
  inputWrapper: {
    backgroundColor: colors._newColors.common.white,
    flex: 1,
    gap: 32,
    paddingHorizontal: 20,
    paddingVertical: 24,
    width: '100%',
  },

  inviteContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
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
  onyxText: { color: colors._newColors.typography.onyx },
  phoneBook: {
    height: 20,
    width: 20,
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
  rowWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
});

export default styles;
