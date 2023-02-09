import { View } from 'react-native';

import { EditIcon, IconButton, Stack, StyledText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const EditableLabelText = ({ label, value, onEdit }: Props) => {
  return (
    <Stack gap={dimensions[1.5]}>
      <View style={styles.labelRow}>
        <StyledText style={styles.label} variant="b1-m">
          {label}
        </StyledText>
        <IconButton
          colorScheme="yellow"
          icon={<EditIcon size={dimensions[2.5]} />}
          size="sm"
          onPress={onEdit}
        />
      </View>
      <StyledText variant="h4">{value}</StyledText>
    </Stack>
  );
};

export default EditableLabelText;
