import { colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bothVibeInsideWrapper: {
    alignItems: 'center',
    height: dimensions[7.5],
    justifyContent: 'center',
  },
  bothVibeTitle: { color: colors.background.white + convertBase100ToHex(36) },
  howBothGradient: {
    height: '100%',
    opacity: 0.32,
    position: 'absolute',
    width: '100%',
  },
});

export default styles;
