import { ViewProps } from 'react-native';

export interface FieldRef extends ViewProps {
  onAddField: () => void;
}
