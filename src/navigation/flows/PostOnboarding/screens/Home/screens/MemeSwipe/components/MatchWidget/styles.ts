import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.paleBlue,
    borderRadius: borderRadii['md'],
    flexDirection: 'row',
    gap: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
    shadowColor: colors.widgetShadowColor,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 5,
  },
});

export default styles;
