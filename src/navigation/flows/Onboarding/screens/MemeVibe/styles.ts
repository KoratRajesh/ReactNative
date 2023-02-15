import { StyleSheet } from 'react-native';
import { dimensions, gridSystem } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  card: { flex: 1 },
  cardList: {
    paddingBottom: dimensions[32],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[8],
  },
  innerWrapper: {
    flex: 1,
    gap: dimensions[4],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    width: '100%',
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[5],
    position: 'relative',
  },
});

export default styles;
