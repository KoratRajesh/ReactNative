import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardWrapper: {
    alignItems: 'center',
    borderRadius: 16,
    flexDirection: 'column',
    gap: 12,
    padding: 16,
  },
  metaText: {
    color: colors.white,
    textAlign: 'center',
  },
});

export default styles;
