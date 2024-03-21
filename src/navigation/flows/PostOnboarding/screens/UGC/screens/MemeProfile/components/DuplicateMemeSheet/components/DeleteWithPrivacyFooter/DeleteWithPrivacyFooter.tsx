import { BaseButton } from '@components';
import { View } from 'react-native';
import { Props } from './types';
import DeleteButton from '../DeleteButton';

const DeleteWithPrivacyFooter = ({
  onPressPrivacySettings,
  onPressDelete,
}: Props) => {
  return (
    <View style={{ gap: 24 }}>
      <BaseButton
        label={`Edit Privacy Settings`}
        onPress={onPressPrivacySettings}
      />
      <DeleteButton onPressDelete={onPressDelete} />
    </View>
  );
};

export default DeleteWithPrivacyFooter;
