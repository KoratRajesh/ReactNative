import { GTMaruFont, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  emptyPromptWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[2],
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[4],
  },
  pickPromptText: {
    color: colors._newColors.primary.yaleBlue,
    fontFamily: GTMaruFont.Italic,
    fontWeight: '500',
  },
  plusIcon: {
    aspectRatio: 1,
    width: dimensions[5],
  },
});

export default styles;
