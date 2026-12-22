import { useEffect } from 'react';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';

const TAG = 'call';

// Stops the phone from sleeping during a call. A phone may refuse, for example
// to save power, and the call goes on without it.
export const useScreenOn = () => {
  useEffect(() => {
    const isOn = activateKeepAwakeAsync(TAG).then(() => true, () => false);
    return () => {
      isOn.then((wasOn) => wasOn && deactivateKeepAwake(TAG)).catch(() => {});
    };
  }, []);
};
