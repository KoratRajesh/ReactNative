import { borderRadii, borderWidths, colors, GTMaruFont } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  answerButtonWrap: {
    color: colors.primary.yaleBlue,
    fontFamily: GTMaruFont.Italic,
  },
  button: {
    alignItems: 'center',
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: 16,
    height: 52,
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  buttonText: {
    color: colors.common.white,
    fontSize: 16,
    fontWeight: '600',
  },
  container: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii['sm'],
    borderWidth: borderWidths['normal'],
    flexDirection: 'column',
    overflow: 'hidden',
    padding: 12,
  },
  dashButtonWrap: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: 10,
    borderStyle: 'dashed',
    borderWidth: borderWidths['normal'],
    flexDirection: 'row',
    gap: 8,
    marginTop: 38,
    paddingHorizontal: 8,
    paddingVertical: 10,
    width: '100%',
  },
  heading: {
    color: colors.typography.onyx,
    fontFamily: GTMaruFont.Italic,
    paddingVertical: 20,
  },
  quetionText: {
    color: colors.typography.vampireBlack,
  },
  shuffleButtonWrap: {
    color: colors.divider.dividerBlueDiv,
    paddingTop: 32,
  },
  wrapperContainer: {
    flex: 1,
    justifyContent: 'center',
    marginHorizontal: 20,
  },
});

export default styles;
