import { colors, dimensions, GTMaruFont } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    bottom: 0,
    elevation: 10,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
    paddingVertical: 12,
    position: 'absolute',
    right: 0,
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  remainingCharacters: { color: colors.typography.tDisabled },
  suggestionText: {
    color: colors.typography.onyx,
    fontFamily: GTMaruFont.Italic,
    fontSize: 10,
    fontWeight: '400',
    paddingTop: 8,
  },
  textAreaWrap: {
    paddingHorizontal: 20,
  },
  wrapper: {
    flex: 1,
    gap: 20,
    paddingTop: dimensions[30],
  },
});

export default styles;
