import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system';

import {
  BaseButton,
  CrossIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { styles } from './styles';
import { Image } from 'expo-image';
import { useFetchInitData } from '@hooks';
import { FlatList } from 'react-native-gesture-handler';
import { TnCItem } from './components';
import type { Props } from './types';
import ImageCropPicker from 'react-native-image-crop-picker';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const TnCScreen = ({ navigation }: Props) => {
  const { data } = useFetchInitData({
    select: (data) => data.ugcTermsAndConditions,
  });
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onProceed = async () => {
    primitiveStorage.set(MetaInfoStorageKeys.UgcTnCAgreed, true);
    const memes = await ImageCropPicker.openPicker({
      mediaType: 'any',
      compressImageQuality: 1,
      includeBase64: true,
      multiple: true,
      maxFiles: 4,
      minFiles: 1,
    });
    const images = await Promise.all(
      memes.map(async (img) => {
        const base64 = await FileSystem.readAsStringAsync(img.path, {
          encoding: 'base64',
        });
        return {
          path: img.path,
          mime: img.mime,
          data: base64,
        };
      })
    );
    navigation.navigate('AddTag', { images: images.slice(0, 4) });
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<CrossIcon color={colors.steelBlue} size={dimensions[4]} />}
            onPress={navigateToPreviousScreen}
          />
        </View>
        <View style={styles.innerWrapper}>
          <Image
            source={require('@images/UGCFlow/TnCBadge.webp')}
            style={styles.image}
          />
          <StyledText style={styles.headerText} variant="h3">
            To give every one the best experience ...
          </StyledText>
          <View style={styles.flatlistContainer}>
            <FlatList
              data={data}
              renderItem={TnCItem}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          </View>
          <View style={buttonWrapperStyle}>
            <BaseButton label="Accept & Continue" onPress={onProceed} />
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default TnCScreen;
