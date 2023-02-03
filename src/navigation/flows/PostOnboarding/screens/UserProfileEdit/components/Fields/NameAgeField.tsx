import { Show, StyledText } from '@components';

import { useUserDetailsPartialQuery } from '@hooks';

import { getAge } from '@utils';

const NameAgeField = () => {
  const { data } = useUserDetailsPartialQuery({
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
