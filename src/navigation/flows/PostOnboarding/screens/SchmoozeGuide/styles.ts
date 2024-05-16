import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    flexDirection: 'row',
    gap: dimensions[8],
    justifyContent: 'space-between',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    marginBottom: 12,
    paddingHorizontal: dimensions[5],
  },
  leftIcon: { transform: [{ rotate: '180deg' }] },
  metaText: {
    color: colors._newColors.typography.onyx,
    textAlign: 'center',
  },
  progressBarWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  text: { textAlign: 'center' },
  welcomeText: { alignSelf: 'center', marginBottom: dimensions[3] },
});

export default styles;
