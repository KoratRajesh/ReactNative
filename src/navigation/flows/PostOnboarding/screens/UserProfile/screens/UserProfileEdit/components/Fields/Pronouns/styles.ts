import { StyleSheet } from 'react-native';
import { dimensions, gridSystem } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  menuWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[4],
    paddingTop: dimensions[4],
  },
  optionsWrapper: {
    gap: dimensions[7],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  selectedPronounsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
  },
  wrapper: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
  },
});

export default styles;
