import { dimensions, colors, GTMaruFont } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addContactWrapper: {
    alignItems: 'center',
    backgroundColor: colors.blueL5,
    borderColor: colors.tfBlue,
    borderRadius: 8,
    borderStyle: 'dashed',
    borderWidth: 1.6,
    flexDirection: 'row',
    gap: 12,
    padding: 8,
    width: '100%',
  },
  crossWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.black,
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
    backgroundColor: colors.white,
    flex: 1,
    gap: 12,
    marginTop: 24,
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
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 12,
    shadowColor: colors.black + convertBase100ToHex(40),
    shadowOffset: {
      height: 1,
      width: 1,
    },
    shadowOpacity: 0.4,
    shadowRadius: 4,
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
    alignContent: 'center',
    backgroundColor: colors.white,
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    shadowColor: colors.black + convertBase100ToHex(40),
    shadowOffset: {
      height: 1,
      width: 1,
    },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
