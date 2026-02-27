export interface Props {
  onChangePromptPress?: () => void;
  onRemovePress?: () => void;
  onUpdateAnswerPress?: () => void;
  options?: string[];
  onOptionPress?: (index: number) => void;
  _colors?: string[];
}
