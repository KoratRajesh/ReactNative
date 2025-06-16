export interface Props {
  onSubmit?: () => void;
  flow: 'underage' | 'onboarding';
  hideLoading?: boolean;
}
