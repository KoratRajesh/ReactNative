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
    backgroundColor: colors.paleBlue,
    gap: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[4],
  },
  carouselWrapper: {
    backgroundColor: colors.blueL3,
    borderRadius: dimensions[3],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[4],
  },
});

export default styles;
