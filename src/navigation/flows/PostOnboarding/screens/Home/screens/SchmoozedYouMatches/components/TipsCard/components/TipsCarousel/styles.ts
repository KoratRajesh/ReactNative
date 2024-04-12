import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardDescription: {
    color: colors.onyxBlue,
    textAlign: 'center',
  },
  carouselWrapper: {
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
  paginationWrapper: {
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  wrapper: {
    backgroundColor: colors.blueL3,
    flex: 1,
  },
});

export default styles;
