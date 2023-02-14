import { StyleSheet } from 'react-native';
import {
  colors,
  dimensions,
  textVariants,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  carouselAddCardWrapper: {
    paddingBottom: dimensions[3] + textVariants['b2-m'].lineHeight,
    paddingTop: dimensions[2],
  },
  carouselContentCard: {
    flex: 1,
    paddingTop: dimensions[2],
  },
  carouselContentCardName: { color: colors.vampireBlack },
  carouselContentCardWrapper: {
    gap: dimensions[3],
    height: '100%',
  },
  contentWrapper: { gap: dimensions[2] },
  wrapper: { gap: dimensions[7] },
});

export default styles;
