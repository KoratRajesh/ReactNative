import { ScreenFrame } from '@components';
import { colors } from '@foundation';
import { ExpoLivenessDetectionView } from 'expo-liveness-detection';
import { useEffect, useState } from 'react';
import { Alert, Button, PermissionsAndroid, View } from 'react-native';
import { Props } from './types';

const URI = 'https://vhagar.schmooze.tech';

const RekogVerificationScreen = ({ navigation }: Props) => {
  const [sessionId, setSessionId] = useState('');
  const [hasPermissions, setHasPermissions] = useState(false);

  const requestPermissions = async () => {
    const res = await PermissionsAndroid.request('android.permission.CAMERA');
    setHasPermissions(res === 'granted');
  };

  const fetchResults = async (session: string) => {
    setSessionId('');
    fetch(`${URI}/liveness/results`, {
      method: 'POST',
      body: JSON.stringify({ session_id: session }),
    }).then((res) => {
      res.json().then((data) => {
        Alert.alert('Success', JSON.stringify(data));
      });
    });
  };

  const handleError = (error: string) => {
    const cancellationKeyWords = ['cancelled', 'canceled', 'cancel'];
    if (cancellationKeyWords.some((word) => error.includes(word))) {
      navigation.goBack();
      Alert.alert('Error', 'Verification process was cancelled');
      return;
    }
    Alert.alert('Error', error);
  };

  const startSession = () => {
    fetch(`${URI}/liveness/session`).then((res) => {
      res.json().then((data) => {
        setSessionId(data.data.session_id);
      });
    });
  };

  useEffect(() => {
    requestPermissions();
  }, []);

  return (
    <ScreenFrame>
      {sessionId.length > 0 && hasPermissions ? (
        <View style={{ flex: 1, backgroundColor: colors.red }}>
          <ExpoLivenessDetectionView
            awsRegion="ap-south-1"
            disableStartView={!false}
            sessionId={sessionId}
            style={{ flex: 1 }}
            onError={(event) => handleError(event.nativeEvent.error)}
            onSuccess={(event) => fetchResults(event.nativeEvent.sessionId)}
          />
        </View>
      ) : (
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        >
          <Button title="Start Session" onPress={startSession} />
        </View>
      )}
    </ScreenFrame>
  );
};

export default RekogVerificationScreen;
