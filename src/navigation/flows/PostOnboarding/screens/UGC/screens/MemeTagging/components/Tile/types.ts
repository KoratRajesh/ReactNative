export interface Props {
  isEnabled: boolean;
  title: string;
  description: string;
  onChange: (isEnabled: boolean) => Promise<void>;
  icon: React.ReactNode;
  toggleEnabled?: boolean;
  scope: 'global' | 'meme';
}
