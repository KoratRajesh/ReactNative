import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const SELECTED_COLOR = '#396BEA';
const SHADE_COLOR = '#00000080';
const styles = StyleSheet.create({
  confirmWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    bottom: 0,
    flexDirection: 'row',
    gap: 12,
    height: 80,
    justifyContent: 'flex-end',
    padding: 20,
    position: 'absolute',
    width: '100%',
  },
  header: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',

    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  image: {
    height: (Dimensions.get('screen').width - 12) / 3,
    margin: 2,
    width: (Dimensions.get('screen').width - 12) / 3,
  },
  indexIcon: {
    alignSelf: 'center',
    color: colors._newColors.common.white,
    fontSize: 10,
    fontWeight: '600',
    position: 'absolute',
    top: -2,
  },
  selectedGradient: {
    backgroundColor: SHADE_COLOR,
    bottom: 0,
    flex: 1,
    height: '100%',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    width: '100%',
  },
  selectedIcon: {
    backgroundColor: SELECTED_COLOR,
    borderColor: colors._newColors.common.white,
    borderRadius: 8,
    borderWidth: 1,
    bottom: 4,
    height: 16,

    justifyContent: 'center',
    position: 'absolute',

    right: 4,
    width: 16,
  },
  topHeading: {
    alignContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,

    justifyContent: 'flex-start',
    paddingHorizontal: 26,
    width: '100%',
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'column',
    flex: 1,

    gap: dimensions[4],
    paddingTop: dimensions[5],
  },
});

export default styles;
