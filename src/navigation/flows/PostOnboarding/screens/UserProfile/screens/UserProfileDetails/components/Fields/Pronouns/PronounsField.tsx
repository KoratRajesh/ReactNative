import { View } from 'react-native';
import { Show, Tag } from '@schmoozedating/oasis';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

const PronounsField = () => {
  const { data: pronouns = [] } = useUserDetailsQuery({
    select: (userData) => userData.pronouns ?? [],
    notifyOnChangeProps: ['data'],
  });

  const hasData = pronouns.length > 0;

  const renderedPronouns = pronouns.map((pronoun) => {
    return <Tag key={pronoun} colorScheme="lightPurple" label={pronoun} />;
  });

  return (
    <Show when={hasData}>
      <View style={styles.wrapper}>{renderedPronouns}</View>
    </Show>
  );
};

export default PronounsField;
