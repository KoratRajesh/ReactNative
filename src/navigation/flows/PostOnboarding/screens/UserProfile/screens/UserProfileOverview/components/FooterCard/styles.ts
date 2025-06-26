import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const TITLE_COLOR = '#E0F2FF33';
const TEXT_COLOR = '#C7E0EF';

const styles = StyleSheet.create({
  cardBg: {
    ...StyleSheet.absoluteFillObject,
  },
  footerDoodle: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.88,
  },
  madeWithHumor: {
    color: TEXT_COLOR,
    paddingTop: dimensions[5],
  },
  platformIcon: {
    aspectRatio: 1,
    height: dimensions[10],
  },
  platformList: {
    flexDirection: 'row',
    gap: dimensions[6],
  },
  title: { color: TITLE_COLOR },
  wrapper: {
    gap: dimensions[9],
    height: 310,
    marginTop: dimensions[10],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[6],
  },
});

export default styles;
