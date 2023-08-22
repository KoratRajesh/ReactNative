import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: { flex: 1 },
  image: {
    aspectRatio: 100 / 132,
    borderColor: colors.oliveGreen,
    borderRadius: 12,
    borderWidth: 4,
    position: 'relative',
    width: 100,
  },
});

export { styles };
