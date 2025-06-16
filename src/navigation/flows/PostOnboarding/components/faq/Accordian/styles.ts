import { GTMaruFont, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  text: {
    color: colors.typography.onyx,
    fontFamily: GTMaruFont.Medium,
    fontSize: 12,
    lineHeight: 20,
    marginVertical: 6,
    textAlign: 'left',
  },
});

export default styles;
