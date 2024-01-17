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
    color: colors.onyx,
    flex: 1,
    flexWrap: 'wrap',
  },
});

export default styles;
