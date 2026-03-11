import { StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import BioWidget from '../../UserProfile/screens/UserProfileEdit/components/Fields/BioWidget';
import { useEffect } from 'react';
import { RenderedComponentProps } from '../types';

const BioField = ({ onValueChange, userData }: RenderedComponentProps) => {
  const userBio = userData?.userBio;

  useEffect(() => {
    onValueChange(!!userBio);
  }, [userBio, onValueChange]);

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
