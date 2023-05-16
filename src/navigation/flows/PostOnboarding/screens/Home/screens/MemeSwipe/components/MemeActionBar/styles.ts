import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  actionBar: {
    backgroundColor: colors.blurHashPlaceholder,
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'flex-end',
    padding: dimensions[4],
  },
});
