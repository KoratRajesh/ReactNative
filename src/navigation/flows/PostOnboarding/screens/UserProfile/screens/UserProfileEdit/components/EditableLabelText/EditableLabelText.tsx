import { View } from 'react-native';
import { EditIcon, IconButton, StyledText } from '@schmoozedating/oasis';
import { dimensions } from '@schmoozedating/oasis/foundation';

import styles from './styles';

import { Props } from './types';

const EditableLabelText = ({ label, value, onEdit }: Props) => {
  return (
    <View style={styles.wrapper}>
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
    </View>
  );
};

export default EditableLabelText;
