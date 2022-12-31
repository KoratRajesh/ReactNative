import { Platform, StyleSheet } from 'react-native';

import { borderRadii, colors, outerShadows } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.white,
    borderRadius: borderRadii.lg,
    height: '100%',
    width: '100%',
    ...Platform.select({
      ios: {
        shadowColor: colors.black + '20', // Color + Opacity in hexadecimal
        shadowOffset: {
          height: outerShadows.popUpCards.y,
          width: 0,
        },
        shadowOpacity: 1,
        shadowRadius: 4,
      },
      android: {
        shadowColor: colors.black,
        elevation: 4,
        shadowOffset: {
          height: outerShadows.popUpCards.y,
          width: 0,
        },
      },
    }),
  },
});

export { styles };
