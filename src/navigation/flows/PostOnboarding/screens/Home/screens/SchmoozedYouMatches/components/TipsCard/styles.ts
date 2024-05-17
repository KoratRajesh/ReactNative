import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadii['lg'],
    marginBottom: 56,
    overflow: 'hidden',
  },
  cardContent: {
    gap: dimensions[5],
  },
  cardContentWrapper: {
    backgroundColor: colors._newColors.common.white,
    gap: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[4],
  },
  carouselWrapper: {
    backgroundColor: colors._newColors.primary.blueShadesBlue_10,
    borderRadius: dimensions[3],
    paddingVertical: dimensions[4],
  },
});

export default styles;
