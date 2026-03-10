import { forwardRef, useImperativeHandle } from 'react';
import { useUserDetailsQuery } from '@hooks';
import type { Props } from './types';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import { FieldRef } from '../types';
import { useNavigation } from '@react-navigation/native';
import { EditProfileNavigationProp } from '../../../types';
import { useFieldsAnalytics } from '../utils';

const PronounsField = (ref) => {
  const navigation = useNavigation<EditProfileNavigationProp>();
  const { logEditTile, logAddTile } = useFieldsAnalytics();
  const { data: pronouns = new Set<string>() } = useUserDetailsQuery({
    select: (userData) => new Set<string>(userData.pronouns ?? []),
    notifyOnChangeProps: ['data'],
  });

  useImperativeHandle(ref, () => ({ onAddField: openBottomSheetContent }));

  const openBottomSheetContent = () => {
    if (pronouns.size > 0) {
      logEditTile('Pronouns', true);
    } else {
      logAddTile('Pronouns');
    }
    navigation.navigate('ProfileCompletion', { field: 'pronoun' });
  };

  const array = Array.from(pronouns);
  const joinedString = array.join(', ');

  return (
    <BasicDetailsTile
      field="Pronouns"
      value={joinedString}
      onPress={openBottomSheetContent}
    />
  );
};

export default forwardRef<FieldRef, Props>(PronounsField);
