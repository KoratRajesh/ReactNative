import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: { gap: 16, paddingBottom: 32, paddingHorizontal: 20 },
  innerWrapper: {
    aspectRatio: 1 / 1.03,
    backgroundColor: colors.white,
    borderRadius: 20,
    overflow: 'hidden',
    width: '100%',
  },
  locationIcon: { aspectRatio: 1, height: 40 },
  locationInfoWrapper: {
    alignItems: 'center',
    backgroundColor: colors.blueL5,
    flexDirection: 'row',
    gap: 8,
    padding: 16,
  },
  wrapper: { flex: 1, gap: 24, paddingHorizontal: 20, paddingTop: 100 },
});

export default styles;
