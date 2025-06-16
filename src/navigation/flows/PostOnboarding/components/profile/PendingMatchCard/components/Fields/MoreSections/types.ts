export type Props = {
  moreSections: {
    datingIntentions?: string;
    religiousBelief?: string;
    height?: string;
    drinkingHabit?: string;
    smokingHabit?: string;
  };
  variant: 'green' | 'blue';
  likeSectionButton?: (section: string, isSmall: boolean) => JSX.Element;
};
