import { colors, GTMaruFont } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  faqText: {
    color: colors.typography.onyx,
    fontFamily: GTMaruFont.Medium,
    fontSize: 12,
    lineHeight: 20,
    marginVertical: 6,
    textAlign: 'left',
  },
  openLinkIcon: { alignSelf: 'center', aspectRatio: 1, height: 12 },
  text: { color: colors.primary.yaleBlue },
  textButton: {
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 4,
    marginTop: 16,
  },
});

export default styles;
