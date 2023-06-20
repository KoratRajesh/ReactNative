import { Dispatch, SetStateAction } from 'react';

export type Props = {
  picsList: string[];
  setPicsList: Dispatch<SetStateAction<string[]>>;
  onPressPlusBotton: () => void;
};

export type CrossButtonProps = {
  onPress: () => void;
};

export type PlusButtonProps = {
  onPressPlusBotton: () => void;
};
