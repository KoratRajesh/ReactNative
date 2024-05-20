import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  google: { aspectRatio: 1, height: 24 },
  header: {
    color: colors._newColors.typography.vampireBlack,
    textAlign: 'center',
  },
  image: { alignSelf: 'center', height: 232, width: 281 },
  text: { color: colors._newColors.typography.onyx, textAlign: 'center' },
  wrapper: { gap: 20, paddingHorizontal: 20, paddingTop: 12 },
});

export default styles;
