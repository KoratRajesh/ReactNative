export interface CountryCodeChipProps {
  isInvalid?: boolean;
  value: string;
}

export interface Props {
  countryCode: string;
  onSubmit?: (number: string) => void;
}
