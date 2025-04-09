import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  dustbin: { height: 30, width: 46 },
  title: { color: colors.typography.vampireBlack, flex: 1 },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    flexDirection: 'row',
    gap: dimensions[2],
  },
});

export default styles;
