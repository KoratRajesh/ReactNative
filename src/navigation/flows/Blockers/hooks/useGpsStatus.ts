import { useEffect, useRef, useState } from 'react';
import DeviceInfo from 'react-native-device-info';

const useGpsStatus = (interval = 2000) => {
  const [isGpsOn, setIsGpsOn] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const pollGpsStatus = async () => {
      const status = await DeviceInfo.isLocationEnabled();
      setIsGpsOn(status);
    };
    // Start polling
    intervalRef.current = setInterval(pollGpsStatus, interval);
    // Initial check immediately
    pollGpsStatus();

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [interval]);

  return isGpsOn;
};

export default useGpsStatus;
