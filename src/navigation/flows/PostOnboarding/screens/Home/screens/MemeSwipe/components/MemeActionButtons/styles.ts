import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const bg_color = 'rgba(0,0,0,0.4)';

const styles = StyleSheet.create({
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: dimensions[6],
  },
  buttonImage: {
    borderRadius: 50,
    height: 50,
    width: 50,
  },
  buttonTitle: {
    color: colors.common.white,
  },
  buttonWrapper: {
    backgroundColor: bg_color,
    borderRadius: borderRadii.full,
    padding: dimensions[1.5],
  },
  centerButton: {
    alignItems: 'center',
    backgroundColor: colors.background.tidalGreen,
    borderRadius: 50,
    height: 80,
    justifyContent: 'center',
    width: 80,
  },
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
  },

  flatBtnWrapper: {
    alignItems: 'center',
    backgroundColor: bg_color,
    borderRadius: dimensions[4],
    gap: dimensions[1],
    padding: dimensions[1.5],
  },
  leftOptionsWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(40),
    borderBottomRightRadius: borderRadii.full,
    borderTopRightRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'flex-end',
    padding: dimensions[2],
    width: dimensions[25],
  },
  lottie: {
    height: dimensions[8],
    width: dimensions[8],
  },
  menuButton: {
    alignItems: 'center',
    borderRadius: 30,
    height: 60,
    justifyContent: 'center',
    margin: 10,
    width: 60,
  },
  menuItem: {
    position: 'absolute',
  },
  menuOptionsWrapper: {
    flexDirection: 'row',
  },
  menuSideOptions: {
    flexDirection: 'column',
    gap: dimensions[6],
  },
  menuText: { color: colors.common.white },
  rightOptionsWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(40),
    borderBottomLeftRadius: borderRadii.full,
    borderTopLeftRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'flex-end',
    padding: dimensions[2],
    width: dimensions[25],
  },
  wrapper: {
    paddingBottom: dimensions[5],
  },
});

export default styles;
