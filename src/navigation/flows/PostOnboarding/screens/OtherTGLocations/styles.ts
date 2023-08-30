import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: { marginTop: 12, width: '100%' },
  cityText: { color: colors.steelBlue },
  footerCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    bottom: 32,
    flexDirection: 'column',
    gap: 8,
    left: 16,
    paddingHorizontal: 16,
    paddingVertical: 26,
    position: 'absolute',
    right: 16,
  },
  footerLocationWrapper: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  header: {
    alignItems: 'center',
    flexDirection: 'column',
    flex: 1,
    gap: 16,
    paddingTop: 140,
  },
  locationBlurImage: { flex: 1, opacity: 0.7 },
  locationIcon: { aspectRatio: 1, width: 160 },
});

export default styles;
