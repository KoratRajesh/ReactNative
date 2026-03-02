import { StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import { TextField } from '@components';

// type Props = {
// onTapClose: () => void;
// };

const WorkField = () => {
  const inputLabel = 'Data science at Microsoft';

  return (
    <View style={styles.wrap}>
      <FieldHeader field="Work" title="Add your work" />
      <View style={styles.inputWrapper}>
        <TextField
          maxLength={60}
          numberOfLines={2}
          placeholder={inputLabel}
          // value={''}
          variant="experimental"
          // onChangeText={() => {}}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  inputWrapper: {
    gap: dimensions[2],
  },
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

export default WorkField;
