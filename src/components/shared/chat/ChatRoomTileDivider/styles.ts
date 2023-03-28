import { StyleSheet } from 'react-native';

import { colors, dimensions, stroke } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.flashWhiteExtraLight,
    flex: 1,
    height: stroke.sm,

    /**
     * dimensions[13] is avatar image's width and dimensions[2.5] is gap b/w avatar and
     * name/message.
     */
    marginLeft: dimensions[13] + dimensions[2.5],
  },
});

export default styles;
