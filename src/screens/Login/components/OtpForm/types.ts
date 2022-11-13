export interface CountryCodeChipProps {
  isDisabled?: boolean;
  isInvalid?: boolean;
}

export interface Props {
  onSubmit?: (number: string) => void;
}
