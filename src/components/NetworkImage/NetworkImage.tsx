import { useReducer } from 'react';
import {
  Image,
  ImageLoadEventData,
  NativeSyntheticEvent,
  View,
} from 'react-native';
import { Show } from '@schmoozedating/oasis';

import styles from './styles';

import { Props } from './types';

const NetworkImage = ({
  containerStyle,
  localFallbackSource,
  source,
  style,
  onLoad,
  ...props
}: Props) => {
  const [isNetworkImageLoaded, markLoadingComplete] = useReducer(
    () => true,
    false
  );

  const networkImageStyle = { opacity: isNetworkImageLoaded ? 1 : 0 };

  const imageLoadHandler = (
    event: NativeSyntheticEvent<ImageLoadEventData>
  ) => {
    markLoadingComplete();
    if (onLoad) {
      onLoad(event);
    }
  };

  return (
    <View style={[containerStyle, styles.wrapper]}>
      <Show when={!!source}>
        <Image
          source={source}
          style={[networkImageStyle, style]}
          onLoad={imageLoadHandler}
          {...props}
        />
      </Show>
      <Show when={!!localFallbackSource && !isNetworkImageLoaded}>
        <Image
          source={localFallbackSource!}
          style={[styles.localImage, style]}
          {...props}
        />
      </Show>
    </View>
  );
};

export default NetworkImage;
