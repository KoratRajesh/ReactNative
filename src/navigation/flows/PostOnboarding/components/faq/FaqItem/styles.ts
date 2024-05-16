import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  openLinkIcon: { alignSelf: 'center', aspectRatio: 1, height: 12 },
  text: { color: colors._newColors.primary.yaleBlue },
  textButton: {
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 4,
    marginTop: 16,
  },
});

export default styles;
