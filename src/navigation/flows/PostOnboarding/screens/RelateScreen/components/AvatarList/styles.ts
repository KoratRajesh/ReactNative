import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderColor: colors.paleBlue,
    borderRadius: dimensions[5],
    borderWidth: 1.5,
    width: dimensions[10],
  },
  chatsWrapper: {
    alignItems: 'center',
    backgroundColor: colors.blueL5,
    borderRadius: dimensions[2],
    flexDirection: 'row',
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[4],
  },
  shareText: { color: colors.onyxBlue, flex: 1, flexWrap: 'wrap' },
});

export default styles;
