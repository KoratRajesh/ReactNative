import { StyleSheet } from 'react-native';

import {
  borderRadii,
  colors,
  dimensions,
  gridSystem,
  stroke,
} from '@foundation';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.monoVariants.chillGrey_5,
    height: stroke['sm'],
    width: '100%',
  },
  menu: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii['md'],
    paddingHorizontal: dimensions[3],
    position: 'absolute',
    width: dimensions[48],
  },
  messageWrapper: {
    maxWidth:
      gridSystem.screenGrid.getWidthByColumns(6) -
      gridSystem.screenGrid.getWidthByColumns(2),
    position: 'absolute',
  },
  otherUserMessageWrapper: { alignSelf: 'flex-end' },
  selfUserMessageWrapper: { alignSelf: 'flex-end' },
  wrapper: {
    backgroundColor: colors.common.black + convertBase100ToHex(70),
    flex: 1,
  },
});

export default styles;
