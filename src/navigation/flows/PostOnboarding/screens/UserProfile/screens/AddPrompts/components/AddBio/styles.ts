import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bullet: {
    color: colors.typography.onyx,
  },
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
    shadowColor: colors.common.black,
    shadowOffset: {
      height: -4,
      width: -4,
    },
    shadowOpacity: 0.1,
    width: '100%',
  },
  header: {
    alignContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 20,
    paddingLeft: 20,
    paddingRight: 12,
  },
  remainingCharacters: { color: colors.typography.tDisabled },
  suggestionText: {
    color: colors.typography.onyx,
    fontFamily: GTMaruFont.ItalicRegular,
  },
  suggestionTextWrap: {
    paddingTop: 8,
  },
  textAreaWrap: {
    paddingHorizontal: 20,
  },
  tipWrapper: { bottom: 22, position: 'absolute', right: 10 },
  tipsIcon: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  toolTipTextWrapper: {
    backgroundColor: colors.common.black,
    borderRadius: borderRadii['full'],
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tooltipText: { color: colors.primary.blueShadesBlue_8 },
  tooltipWrapper: { position: 'absolute', right: 8, top: 156 },
  wrapper: {
    flex: 1,
    paddingTop: dimensions[30],
  },
});

export default styles;
