export interface Props {
  defaultAnswer: string;
  defaultPrompt: string;
  onUpdate: (data: { answer?: string; prompt?: string }) => void;
}

export interface Ref {
  openPrompts: () => void;
  openMenu: () => void;
}
