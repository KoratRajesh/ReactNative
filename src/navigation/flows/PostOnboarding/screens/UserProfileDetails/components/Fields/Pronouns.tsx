import { BidirectionalGapContainer, Show, Tag } from '@components';

import { useUserDetailsPartialQuery } from '@hooks';

import { dimensions } from '@foundation';

const PronounsField = () => {
  const { data: pronouns = [] } = useUserDetailsPartialQuery({
    select: (userData) => userData.pronouns ?? [],
    notifyOnChangeProps: ['data'],
  });

  const hasData = pronouns.length > 0;

  const renderedPronouns = pronouns.map((pronoun) => {
    return <Tag key={pronoun} colorScheme="lightPurple" label={pronoun} />;
  });

  return (
    <Show when={hasData}>
      <BidirectionalGapContainer gap={dimensions[3]}>
        {renderedPronouns}
      </BidirectionalGapContainer>
    </Show>
  );
};

export default PronounsField;
