import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNotify } from '../components/ui';
import { errorMessage } from './format';
import { refresh } from './queries';

// For buttons that change something: sends the request, refreshes the given
// paths, and tells people when it fails. `run` resolves to whether it worked.
export const useAction = (...paths) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const [isBusy, setIsBusy] = useState(false);

  const run = async (request, success) => {
    setIsBusy(true);
    try {
      await request();
      await refresh(client, ...paths);
      if (success) notify(success);
      return true;
    } catch (error) {
      notify(error.isAxiosError ? errorMessage(error) : error.message, 'bad');
      return false;
    } finally {
      setIsBusy(false);
    }
  };
  return { run, isBusy };
};
