import { assetMap } from './ProfessionField';

export type Props = {
  profession: {
    Work: string | undefined;
    College: string | undefined;
    Languages: string | undefined;
  };
  variant: 'blue' | 'green';
};

export type FieldProps = {
  variant: 'blue' | 'green';
  field: keyof typeof assetMap;
  value: string;
};
export type DividerProps = {
  variant: 'blue' | 'green';
};
