import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: { aspectRatio: 1, borderRadius: dimensions[1] },
  innerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  text: { flex: 1 },
  thunderIcon: { aspectRatio: 1, height: 20 },
  wrapper: {
    backgroundColor: colors.babyBlue,
    borderRadius: dimensions[3],
    flexDirection: 'column',
    gap: dimensions[2],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[2],
  },
});

export default styles;
