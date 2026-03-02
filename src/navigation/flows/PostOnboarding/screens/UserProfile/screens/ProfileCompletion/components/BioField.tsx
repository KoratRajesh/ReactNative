import { StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import BioWidget from '../../UserProfileEdit/components/Fields/BioWidget';

const BioField = () => {
  return (
    <View style={styles.wrap}>
      <FieldHeader field="bio" />
      <BioWidget isHideTitle />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

export default BioField;
