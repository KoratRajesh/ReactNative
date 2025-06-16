export type Profession = { id: number; name: 'Studying' | 'Working' };
export type RenderProfessions = Profession[];

export type Props = {
  isLoading: boolean;
  isPaused: boolean;
  setSelectedProfession: React.Dispatch<React.SetStateAction<string>>;
  selectedProfession: string;
  nameSetter: (name: string) => void;
  onSubmit: () => void;
  name: {
    school: string;
    work: string;
  };
};
