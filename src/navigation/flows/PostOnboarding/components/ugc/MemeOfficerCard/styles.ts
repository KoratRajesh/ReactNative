import { dimensions, newColors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    backgroundColor: newColors.background.backgroundWhite,
    borderColor: newColors.divider.dividerBlueDiv,
    borderRadius: dimensions[5],
    borderWidth: 1.2,
    flexDirection: 'column',
    padding: dimensions[4],
  },
  innerWrapper: { flexDirection: 'column', gap: dimensions[3] },
  metaText: { textAlign: 'center' },
});

export { styles };
