import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: { aspectRatio: 1, width: dimensions[4] },
  text: { flex: 1 },
  thunderIcon: { aspectRatio: 1, height: 20 },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.babyBlue,
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[3],
  },
});

export default styles;
