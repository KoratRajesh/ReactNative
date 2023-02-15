import { Show, StyledText } from '@schmoozedating/oasis';

import { useUserDetailsQuery } from '@hooks';

import { getAge } from '@utils';

import styles from './styles';

const NameAgeField = () => {
  const { data } = useUserDetailsQuery({
    select: (userData) => ({
      name: userData.firstName,
      age: getAge(userData.dob),
    }),
    notifyOnChangeProps: ['data'],
  });

  return (
    <Show when={!!data}>
      <StyledText style={styles.text} variant="h2">
        {data?.name}, {data?.age}
      </StyledText>
    </Show>
  );
};

export default NameAgeField;
