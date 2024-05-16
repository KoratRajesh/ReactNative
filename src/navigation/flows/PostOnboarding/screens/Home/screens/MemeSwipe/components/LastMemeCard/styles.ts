import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  button: { paddingBottom: 28, paddingHorizontal: 20 },
  contentWrapper: {
    alignItems: 'center',
    flexDirection: 'column',
    flex: 1,
    gap: 24,
    paddingHorizontal: 20,
    paddingTop: 32,
  },
  image: {
    aspectRatio: 220 / 234,
    width: 220,
  },
  metaText: { color: colors._newColors.common.white, textAlign: 'center' },
});

export default styles;
