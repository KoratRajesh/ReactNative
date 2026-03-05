import { StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import { TextField } from '@components';
import { RenderedComponentProps } from '../types';
import { useEffect, useState } from 'react';

const CollegeField = ({ onValueChange, userData }: RenderedComponentProps) => {
  const [value, setValue] = useState(userData?.school ?? '');
  const inputLabel = 'Bangalore University';

  useEffect(() => {
    if (userData?.school) {
      setValue(userData.school);
    }
  }, [userData?.school]);

  const handleChangeText = (text: string) => {
    setValue(text);
    const newValue = text.trim();
    onValueChange(newValue.length > 0, { school: newValue });
  };

  return (
    <View style={styles.wrap}>
      <FieldHeader field="college" />
      <View style={styles.inputWrapper}>
        <TextField
          maxLength={60}
          numberOfLines={2}
          placeholder={inputLabel}
          value={value}
          variant="experimental"
          onChangeText={handleChangeText}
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

export default CollegeField;
