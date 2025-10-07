import {
  borderRadii,
  colors,
  dimensions,
  gridSystem,
  stroke,
} from '@foundation';

import { StyleSheet } from 'react-native';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: stroke['md'],
    width: '100%',
  },
  menu: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii['lg'],
    // position: 'absolute',
    // width: dimensions[48],
    // width:Dimensions.get('window').width *0.75,
    padding: dimensions[2],
    paddingTop: dimensions[3],
  },
  menuCommunity: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii['md'],
    paddingHorizontal: dimensions[3],
    // position: 'absolute',
    width: dimensions[48],
  },
  messageWrapper: {
    maxWidth: gridSystem.screenGrid.getWidthByColumns(6),
    position: 'absolute',
  },
  otherUserMessageWrapper: { alignSelf: 'flex-end' },
  selfUserMenu: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii['lg'],
    minWidth: 248,
    padding: dimensions[2],
  },
  selfUserMessageWrapper: { alignSelf: 'flex-end' },
  wrapper: {
    backgroundColor: colors.common.black + convertBase100ToHex(80),
    flex: 1,
  },
});

export default styles;
