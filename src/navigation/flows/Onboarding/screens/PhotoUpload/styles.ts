import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';
const CONNECT_TEXT_COLOR = '#086C96';
const styles = StyleSheet.create({
  buttonWrapper: {
    bottom: 24,
    left: 0,
    minHeight: dimensions[13],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'absolute',
    right: 0,
  },
  card: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    flex: 1,
    flexDirection: 'column',
    gap: dimensions[2],
    height: dimensions[31],
    justifyContent: 'center',
    minWidth: '33%',
  },
  cardImage: {
    height: dimensions[9],
    width: dimensions[14],
  },
  connect: {
    color: CONNECT_TEXT_COLOR,
  },
  contentWrapper: {
    flex: 1,
    flexDirection: 'column',
    gap: dimensions[7],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  innerWrapper: {
    // backgroundColor: colors.red,
    flexDirection: 'column',
    gap: dimensions[6],
  },
  instagram: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[4],
  },
  instagramImage: {
    height: dimensions[7],
    width: dimensions[7],
  },
  instagramText: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  metaText: {
    gap: dimensions[2],
  },
  photoPickerCards: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  tagline: {
    alignItems: 'center',
    backgroundColor: colors.paleBlue,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[3],
  },
  taglineImage: {
    height: dimensions[7],
    width: dimensions[7],
  },
  text: {
    color: colors.onyx,
  },
});

export { styles };
