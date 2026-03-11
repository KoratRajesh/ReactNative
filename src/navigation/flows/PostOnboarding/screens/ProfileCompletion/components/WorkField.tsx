import { StyleSheet, TextInput, View } from 'react-native';
import { dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import { TextField } from '@components';
import { RenderedComponentProps } from '../types';
import { useEffect, useRef, useState } from 'react';

const WorkField = ({ onValueChange, userData }: RenderedComponentProps) => {
  const [value, setValue] = useState(userData?.work ?? '');
  const inputLabel = 'Data science at Microsoft';

  useEffect(() => {
    if (userData?.work) {
      setValue(userData.work);
    }
  }, [userData?.work]);

  const handleChangeText = (text: string) => {
    setValue(text);
    const newValue = text.trim();
    onValueChange(newValue.length > 0, { work: newValue });
  };

  const workRef = useRef<TextInput>(null);
  useEffect(() => {
    const timeout = setTimeout(() => {
      workRef.current?.focus();
    }, 600);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <View style={styles.wrap}>
      <FieldHeader field="work" />
      <View style={styles.inputWrapper}>
        <TextField
          ref={workRef}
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

export default WorkField;
