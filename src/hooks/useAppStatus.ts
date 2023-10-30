import { useEffect, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
/**
 * Returns the current state of the app.
 *
 * @return {AppStateStatus} The current state of the app.
 */
const useAppStatus = () => {
  const currentState = AppState.currentState;
  const [appState, setAppState] = useState(currentState);

  useEffect(() => {
    function onChange(newState: AppStateStatus) {
      setAppState(newState);
    }

    const subscription = AppState.addEventListener('change', onChange);

    return () => {
      subscription.remove();
    };
  }, []);

  return appState;
};

export default useAppStatus;
