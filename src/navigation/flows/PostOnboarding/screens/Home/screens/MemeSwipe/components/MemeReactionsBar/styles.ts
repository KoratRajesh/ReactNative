import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionBar: {
    alignSelf: 'center',
    bottom: dimensions[4],
    position: 'absolute',
  },
  actionButtons: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[6],
    marginLeft: 'auto',
  },
  buttonWrapper: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.common.black + convertBase100ToHex(10),
    borderRadius: borderRadii.full,
    justifyContent: 'center',
    padding: dimensions[2],
  },
  icon: {
    aspectRatio: 1,
    width: dimensions[7],
  },
});

export default styles;
