import { DeleteIcon, TextButton } from '@components';
import { colors } from '@foundation';
import { View } from 'react-native';
import { Props } from './types';

const DeleteButton = ({ onPressDelete }: Props) => {
  return (
    <View style={{ alignSelf: 'center' }}>
      <TextButton
        colorScheme="red"
        icon={<DeleteIcon color={colors.cinnabarRed} strokeWidth={2} />}
        iconPosition="left"
        label="Delete this meme"
        onPress={onPressDelete}
      />
    </View>
  );
};

export default DeleteButton;
