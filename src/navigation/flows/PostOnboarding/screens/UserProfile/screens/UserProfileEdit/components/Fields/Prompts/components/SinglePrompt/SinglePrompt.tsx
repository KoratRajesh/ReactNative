import { View } from 'react-native';

import styles from './styles';
import { Props } from './types';
import { Divider, EditIcon, IconButton, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

const SinglePrompt = ({ prompt, onPressEdit }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.topWrapper}>
        <StyledText style={styles.prompt} variant="b2-b">
          {prompt.prompt}
        </StyledText>
        <IconButton
          icon={<EditIcon size={dimensions[3]} />}
          size="md"
          onPress={onPressEdit}
        />
      </View>
      <Divider color={colors.divider.dividerWhiteDiv} />
      <View style={styles.bottomWrapper}>
        <StyledText
          style={[styles.prompt, { color: colors.typography.onyx }]}
          variant="b2-m"
        >
          {prompt.response}
        </StyledText>
      </View>
    </View>
  );
};

export default SinglePrompt;
