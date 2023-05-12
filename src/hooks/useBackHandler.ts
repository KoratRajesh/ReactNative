import { useState, useEffect } from 'react';
import { BackHandler, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

type Callback = () => void;

const useBackHandler = (callback?: Callback) => {
  const navigation = useNavigation();
  const [backButtonPressed, setBackButtonPressed] = useState(false);

  useEffect(() => {
    const backAction = () => {
      if (navigation.canGoBack()) {
        if (callback) {
          callback();
        } else {
          navigation.goBack();
        }
        return true;
      } else if (!backButtonPressed) {
        setBackButtonPressed(true);
        Alert.alert(
          'Exit App',
          'Are you sure you want to exit?',
          [
            { text: 'Cancel', onPress: () => setBackButtonPressed(false) },
            { text: 'Exit', onPress: () => BackHandler.exitApp() },
          ],
          { cancelable: false }
        );
        return true;
      } else {
        BackHandler.exitApp();
        return true;
      }
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, [backButtonPressed, callback, navigation]);

  return backButtonPressed;
};

export default useBackHandler;
