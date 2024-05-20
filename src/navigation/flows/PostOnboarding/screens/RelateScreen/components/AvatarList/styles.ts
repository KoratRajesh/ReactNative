import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderColor: colors._newColors.others.blueL5,
    borderRadius: dimensions[5],
    borderWidth: 2.4,
    width: dimensions[10],
  },
  chatsWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.others.blueL5,
    borderRadius: dimensions[2],
    flexDirection: 'row',
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[4],
  },
  countView: {
    alignItems: 'center',
    backgroundColor: colors._newColors.others.blueL3,
    justifyContent: 'center',
  },
  shareText: {
    color: colors._newColors.typography.onyx,
    flex: 1,
    flexWrap: 'wrap',
  },
});

export default styles;
