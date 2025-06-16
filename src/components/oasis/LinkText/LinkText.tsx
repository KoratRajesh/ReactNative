import { Linking } from 'react-native';

import StyledText from '../StyledText';

import type { Props } from './types';

const LinkText = ({ url, variant = 'b2', ...props }: Props) => {
  const openLink = async () => {
    const canOpenLink = await Linking.canOpenURL(url);
    if (canOpenLink) {
      Linking.openURL(url);
    }
  };

  return (
    <StyledText
      accessibilityRole="link"
      variant={variant}
      onPress={openLink}
      {...props}
    />
  );
};

export default LinkText;
