import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';
const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.divider.dividerBlueDiv,
    flex: 1,
    height: 1.2,
    marginVertical: 2,
    // eslint-disable-next-line react-native/sort-styles
    borderRadius: 4,
    /**
     * dimensions[13] is avatar image's width and dimensions[2.5] is gap b/w avatar and
     * name/message.
     */
    marginLeft: dimensions[13] + dimensions[2.5],
    marginRight: dimensions[5],
  },
});

export default styles;
