import { View } from 'react-native';

import { ScreenFrame, TextButton, ForwardIcon, Show } from '@components';
import { dimensions } from '@foundation';

import { InvalidPhotoCard } from './components';
import { Props } from './types';
import styles from './styles';
import { useFetchInitData } from '@hooks';

const InvalidPhotoScreen = ({ navigation, route }: Props) => {
  const { data: isIncognitoEnabled } = useFetchInitData({
    select: (data) => data.isIncognitoEnabled,
  });
  const onPressIncognito = () => {
    navigation.navigate('Incognito');
  };
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View>
          <InvalidPhotoCard
            profilePic={route.params.profilePics[0]}
            totalPics={route.params.profilePics.length}
          />
        </View>
        <Show when={!!isIncognitoEnabled}>
          <View>
            <TextButton
              colorScheme="blue"
              icon={<ForwardIcon size={dimensions[2]} />}
              label="I don’t want everyone to see me"
              size="md"
              onPress={onPressIncognito}
            />
          </View>
        </Show>
      </View>
    </ScreenFrame>
  );
};

export default InvalidPhotoScreen;
