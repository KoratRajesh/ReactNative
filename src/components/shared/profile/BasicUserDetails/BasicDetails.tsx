import { View } from 'react-native';

import { Show, StyledText } from '../../../oasis';

import styles from './styles';

import { Props } from './types';

const BasicDetails = ({ age, children, name, pronouns, style }: Props) => {
  const pronounsLabel = pronouns ? pronouns.join(', ') : null;

  return (
    <View style={[styles.wrapper, style]}>
      <View style={styles.namePronounsWrapper}>
        <StyledText style={styles.name} variant="h2">
          {name}, {age}
        </StyledText>
        <Show when={!!pronouns}>
          <StyledText style={styles.pronouns} variant="c1-m">
            {pronounsLabel}
          </StyledText>
        </Show>
      </View>

      {children}
    </View>
  );
};

export default BasicDetails;
