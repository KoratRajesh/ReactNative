import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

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
    paddingBottom: dimensions[5],
    paddingLeft: dimensions[5],
  },
  leftIcon: { transform: [{ rotate: '180deg' }] },
  progressBarWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  shadowWrapper: {
    backgroundColor: colors._newColors.common.white,
    elevation: 25,
    shadowColor: colors._newColors.common.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    width: Dimensions.get('screen').width,
  },
  text: { textAlign: 'center' },
  welcomeText: { alignSelf: 'center', marginBottom: dimensions[3] },
});

export default styles;
