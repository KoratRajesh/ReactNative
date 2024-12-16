import { GTMaruFont, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  emptyPromptWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[4],
  },
  pickPromptText: {
    color: colors.primary.yaleBlue,
    flex: 1,
    fontFamily: GTMaruFont.Italic,
    fontWeight: '500',
    lineHeight: 18,
  },
  plusIcon: {
    aspectRatio: 1,
    width: dimensions[5],
  },
});

export default styles;
