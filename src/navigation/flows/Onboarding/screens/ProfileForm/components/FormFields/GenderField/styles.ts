import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.chillGrey5,
    height: dimensions['px'],
    width: '100%',
  },
  wrapper: { gap: dimensions[3] },
});

export default styles;
