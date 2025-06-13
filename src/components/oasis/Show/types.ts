export interface Props {
  children: JSX.Element;
  fallback?: JSX.Element | null;
  when: boolean;
  animate?: boolean;
  delay?: number;
}
