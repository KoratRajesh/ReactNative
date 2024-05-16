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
    marginBottom: 12,
  },
  leftIcon: { transform: [{ rotate: '180deg' }] },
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
