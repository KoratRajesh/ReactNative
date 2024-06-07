import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  gestureChip: {
    alignSelf: 'center',
    backgroundColor: colors.common.black,
    borderColor: colors.background.tidalGreen,
    borderRadius: 12,
    borderWidth: 1.2,
    left: '30%',
    padding: 8,
    position: 'absolute',
    top: -36,
  },
});

export default styles;
