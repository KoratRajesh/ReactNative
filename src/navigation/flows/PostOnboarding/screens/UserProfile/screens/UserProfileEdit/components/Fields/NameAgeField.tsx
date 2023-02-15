import { Show, StyledText } from '@schmoozedating/oasis';

import { useUserDetailsQuery } from '@hooks';

import { getAge } from '@utils';

const NameAgeField = () => {
  const { data } = useUserDetailsQuery({
    select: (userData) => {
      return {
        name: userData.firstName,
        age: getAge(userData.dob),
      };
    },
    notifyOnChangeProps: ['data'],
  });

  return (
    <Show when={!!data}>
      <StyledText variant="h2">
        {data?.name}, {data?.age}
      </StyledText>
    </Show>
  );
};

export default NameAgeField;
