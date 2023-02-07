import { Show, StyledText } from '@components';

import { useUserDetailsPartialQuery } from '@hooks';

import styles from './styles';

const NameAgeField = () => {
  const { data: gender } = useUserDetailsPartialQuery({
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
