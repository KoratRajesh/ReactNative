export interface CountryCodeChipProps {
  isInvalid?: boolean;
  value: string;
}

export interface Props {
  onSubmit?: (number: string) => void;
}
