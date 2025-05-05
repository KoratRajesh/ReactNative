import { useAuth } from '@hooks';
import FastImage from '@d11/react-native-fast-image';

const AuthImage = ({ source, style, resizeMode, ...rest }) => {
  const authToken = useAuth((auth) => auth.token);

  const mergedSource = {
    ...source,
    headers: {
      ...source.headers,
      Authorization: authToken,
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
