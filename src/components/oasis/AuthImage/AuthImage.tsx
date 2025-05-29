import { useAuth } from '@hooks';
import FastImage from '@d11/react-native-fast-image';
import { Platform } from 'react-native';

const AuthImage = ({ source, style, resizeMode, ...rest }) => {
  const authToken = useAuth((auth) => auth.token);

  const mergedSource = {
    ...source,
    headers:
      Platform.OS === 'android'
        ? {
            ...source.headers,
            Authorization: authToken,
          }
        : {
            ...source.headers,
          },
  };

  return (
    <FastImage
      resizeMode={resizeMode}
      source={mergedSource}
      style={style}
      {...rest}
    />
  );
};

export default AuthImage;
