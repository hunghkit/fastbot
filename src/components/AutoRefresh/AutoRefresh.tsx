import React, {useEffect, useRef} from 'react';
import {useMultiExchangeData} from '../../hooks/useMultiExchangeData';
import {useSelector} from 'react-redux';
import {selectActiveExchanges} from '../../store/exchange/selectors';

interface AutoRefreshProps {
  interval?: number; // in milliseconds, default 30000 (30 seconds)
  enabled?: boolean;
  onRefresh?: () => void;
}

const AutoRefresh: React.FC<AutoRefreshProps> = ({
  interval = 30000, // 30 seconds default
  enabled = true,
  onRefresh,
}) => {
  const {fetchAllData, loading} = useMultiExchangeData();
  const activeExchanges = useSelector(selectActiveExchanges);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const performRefresh = async () => {
    if (activeExchanges.length > 0 && !loading.allDataLoading) {
      try {
        await fetchAllData();
        onRefresh?.();
      } catch (error) {
        console.error('Auto refresh error:', error);
      }
    }
  };

  useEffect(() => {
    if (enabled && activeExchanges.length > 0) {
      // Clear existing interval
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }

      // Set up new interval
      intervalRef.current = setInterval(performRefresh, interval);

      // Perform initial refresh
      performRefresh();
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [enabled, activeExchanges.length, interval]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return null; // This component doesn't render anything
};

export default AutoRefresh;
