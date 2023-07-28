import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: { aspectRatio: 1, borderRadius: dimensions[3], width: dimensions[8] },
  text: { flex: 1 },
  thunderIcon: { aspectRatio: 1, height: 20 },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.babyBlue,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[3],
  },
});

export default styles;
