import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  contentWrapper: {
    flex: 1,
    gap: 32,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 220 / 234,
    width: 140,
  },
  metaText: { color: colors.common.white, textAlign: 'center' },
  textContainer: { gap: 12 },
});

export default styles;
