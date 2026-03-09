import { StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import { RenderedComponentProps } from '../types';
import { useEffect, useState } from 'react';
import SearchHometown from '../../UserProfile/screens/UserProfileEdit/components/Fields/Hometown/components/SearchHometown/SearchHometown';

const HometownField = ({
  onValueChange,
  userData,
  onSearchFocus,
}: RenderedComponentProps) => {
  const [selectedHometown, setSelectedHometown] = useState(
    userData?.hometown ?? ''
  );

  useEffect(() => {
    const hometown = userData?.hometown ?? '';
    setSelectedHometown(hometown);
  }, [userData?.hometown]);

  const onSelectHometown = (label: string) => {
    setSelectedHometown(label);
    onValueChange(label.length > 0, { hometown: label });
  };

  return (
    <View style={styles.wrap}>
      <FieldHeader field="hometown" />
      <SearchHometown
        hometown={selectedHometown}
        showFallbackUI={false}
        onAdd={onSelectHometown}
        onFocus={onSearchFocus}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

export default HometownField;
