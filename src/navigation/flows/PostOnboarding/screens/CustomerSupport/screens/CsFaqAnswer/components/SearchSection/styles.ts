import { colors, dimensions, GTMaruFont } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  faqText: {
    color: colors.typography.onyx,
    fontFamily: GTMaruFont.Medium,
    fontSize: 12,
    lineHeight: 18,
    marginVertical: 6,
    textAlign: 'left',
  },
  questionText: {
    color: colors.typography.vampireBlack,
    flex: 1,
  },
  questionWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
  },
  wrapper: {
    gap: dimensions[3],
  },
});

export default styles;
