export type Props = {
  moreSections: {
    datingIntentions?: string;
    religiousBelief?: string;
    height?: string;
    drinkingHabit?: string;
    smokingHabit?: string;
  };
  variant: 'green' | 'blue';
  likeSectionMButton?: JSX.Element;
  likeSectionSButton?: JSX.Element;
};
