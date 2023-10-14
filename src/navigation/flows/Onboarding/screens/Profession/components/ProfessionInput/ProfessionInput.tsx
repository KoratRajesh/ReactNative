import { View } from 'react-native';

import { Show, StyledText, TextField } from '@components';

import { styles } from './styles';

import type { Props } from './types';

const ProfessionInput = ({ name, selectedProfession, setName }: Props) => {
  const textTitle =
    selectedProfession === 'Studying' ? 'Add your college' : 'Add your work';
  const inputLabel =
    selectedProfession === 'Studying'
      ? 'Enter your college'
      : 'Data science at Microsoft';
  return (
    <Show when={!!selectedProfession}>
      <View style={styles.inputWrapper}>
        <StyledText>{textTitle}</StyledText>
        <TextField
          // multiline
          // TODO: Fetch it from app config instead of
          maxLength={60}
          numberOfLines={2}
          placeholder={inputLabel}
          value={name}
          variant="experimental"
          onChangeText={setName}
        />
      </View>
    </Show>
  );
};

export default ProfessionInput;
