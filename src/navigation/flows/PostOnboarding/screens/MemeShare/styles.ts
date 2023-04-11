import { StyleSheet } from 'react-native';

import { borderRadii } from '@foundation';

const styles = StyleSheet.create({
  contactWrapper: {
    marginHorizontal: 20,
  },
  container: { flex: 1 },
  image: {
    borderRadius: borderRadii.sm,
    height: 52,
    marginHorizontal: 10,
    padding: 10,
    width: 48,
  },
  imageWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    marginTop: 4,
    verticalAlgn: 'middle',
  },
  platformWrapper: {
    marginVertical: 12,
    width: '100%',
  },
});

export default styles;
