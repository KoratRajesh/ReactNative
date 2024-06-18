import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const TITLE_COLOR = '#4280A6';

const styles = StyleSheet.create({
  doge: {
    aspectRatio: 1 / 1,
    height: dimensions[13],
  },
  footerCard: {
    gap: dimensions[3],
    marginTop: 36,
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[6],
  },
  footerDoodle: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.7,
  },

  title: { color: TITLE_COLOR },
});

export default styles;
