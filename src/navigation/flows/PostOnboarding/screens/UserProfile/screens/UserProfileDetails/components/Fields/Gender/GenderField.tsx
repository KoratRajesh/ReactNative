import { Show, StyledText } from '@schmoozedating/oasis';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

const NameAgeField = () => {
  const { data: gender } = useUserDetailsQuery({
    select: (userData) => userData.gender,
    notifyOnChangeProps: ['data'],
  });

  return (
    <Show when={!!gender}>
      <StyledText style={styles.text} variant="b1-m">
        {gender}
      </StyledText>
    </Show>
  );
};

export default NameAgeField;
