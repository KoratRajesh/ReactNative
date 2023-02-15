import { StyleSheet } from 'react-native';
import { dimensions } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  chipsWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[4],
    justifyContent: 'flex-start',
    paddingTop: dimensions[5],
  },
  tagsWrapper: {
    alignItems: 'flex-start',
    columnGap: dimensions[2],
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    rowGap: dimensions[2.5],
  },
  wrapper: { gap: dimensions[3] },
});

export default styles;
