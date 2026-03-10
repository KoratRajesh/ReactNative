import { forwardRef, useImperativeHandle } from 'react';
import { useFieldsAnalytics } from '../utils';
import { useUserDetailsQuery } from '@hooks';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import { FieldRef } from '../types';
import { useNavigation } from '@react-navigation/native';
import { EditProfileNavigationProp } from '../../../types';

const field = 'Languages I know';
const LanguageField = (props, ref) => {
  const navigation = useNavigation<EditProfileNavigationProp>();
  const { logEditTile, logAddTile } = useFieldsAnalytics();
  const { data } = useUserDetailsQuery();
  const languages = data?.languages ?? [];

  const onPressTile = () => {
    if (languages.length > 0) {
      logAddTile('Languages');
    } else {
      logEditTile('Languages', true);
    }
    navigation.navigate('ProfileCompletion', { field: 'languages' });
  };

  useImperativeHandle(ref, () => ({ onAddField: onPressTile }));
  return (
    <BasicDetailsTile
      field={field}
      value={languages.join(', ')}
      onPress={onPressTile}
    />
  );
};

export default forwardRef<FieldRef>(LanguageField);
