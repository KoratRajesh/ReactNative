import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Stack, WavyTopContainer } from '@components';
import { CardStack } from './components';

import { useSwipeableMemeList } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

const HomeScreen = () => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const footerStyle = {
    paddingBottom: Math.max(bottom, dimensions[8]),
    paddingTop: dimensions[3],
  };

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <Stack gap={dimensions[4]} style={styles.innerWrapper}>
        <View style={styles.header}>
          {/* TODO: Add buttons instead of View */}
          <View />

          <Image
            source={require('@images/common/logo.webp')}
            style={styles.logo}
          />

          {/* TODO: Add buttons instead of View */}
          <View />
        </View>

        <View style={styles.contentWrapper}>
          <View
            style={{
              height: 80,
              marginBottom: dimensions[5],
            }}
          />
          <CardStackContainer />
        </View>
      </Stack>

      <WavyTopContainer style={footerStyle} />
    </View>
  );
};

const CardStackContainer = () => {
  const { data, isFetching } = useSwipeableMemeList();

  const swipeHandler = (type: 'SCHMOOZE' | 'SNOOZE' | 'SUPERLIKE') => {
    // setMemeList((list) => list.splice(1));
    console.log(type);
  };

  // TODO: Add loading fallback
  return isFetching ? null : (
    <CardStack itemsData={data} onSwipe={swipeHandler} />
  );
};

export { HomeScreen };
