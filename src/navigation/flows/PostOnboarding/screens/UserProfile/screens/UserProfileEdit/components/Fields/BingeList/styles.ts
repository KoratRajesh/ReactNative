import { StyleSheet } from 'react-native';

import { colors, dimensions, textVariants } from '@foundation';

const CARD_CROSS_BUTTON_OFFSET = dimensions[2];

const styles = StyleSheet.create({
  carousel: { paddingTop: CARD_CROSS_BUTTON_OFFSET },
  carouselAddCardWrapper: {
    paddingBottom: dimensions[3] + textVariants['b2-m'].lineHeight,
  },
  carouselContentCard: { flex: 1 },
  carouselContentCardName: { color: colors.vampireBlack },
  carouselContentCardWrapper: { height: '100%' },
  wrapper: { marginBottom: dimensions[7] },
});

export default styles;
