import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardDescription: {
    color: colors._newColors.typography.onyx,
    textAlign: 'center',
  },
  carouselWrapper: {
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
  paginationWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  wrapper: {
    backgroundColor: colors._newColors.others.blueL3,
    flex: 1,
  },
});

export default styles;
