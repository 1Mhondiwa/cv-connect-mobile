import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { refresh } from '../../lib/queries';
import { onLive } from '../../lib/realtime';

// Keeps interviews current on every tab of a dashboard, so the button to join
// a call is there as soon as someone opens the list.
export const useLiveInterviews = () => {
  const client = useQueryClient();
  useEffect(() => {
    const reload = () => refresh(client, '/interview');
    return onLive({ interview_updated: reload, connect: reload });
  }, [client]);
};
