import { Linking } from 'react-native';

import { StyledText } from '../StyledText';

import { Props } from './types';

const LinkText = ({ style, url, variant = 'b2', ...props }: Props) => {
  const openLink = async () => {
    const canOpenLink = await Linking.canOpenURL(url);
    if (canOpenLink) {
      Linking.openURL(url);
    }
  };

  return (
    <StyledText
      accessibilityRole="link"
      style={style}
      variant={variant}
      onPress={openLink}
      {...props}
    />
  );
};

export { LinkText };
