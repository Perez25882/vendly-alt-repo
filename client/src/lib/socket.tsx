import React, { useEffect, useState, createContext, useContext } from 'react';
import { queryClient } from './query';

/**
 * Mock Socket implementation for Vendly.
 * Simulates real-time events like 'new_order' and 'payout_processed'.
 */

type SocketEvent = 'new_order' | 'payout_processed' | 'reseller_joined';

interface SocketContextType {
  lastEvent: { type: SocketEvent; timestamp: number } | null;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType>({ lastEvent: null, isConnected: false });

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lastEvent, setLastEvent] = useState<{ type: SocketEvent; timestamp: number } | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Simulate connection delay
    const timer = setTimeout(() => setIsConnected(true), 1000);

    // Simulate random events
    const interval = setInterval(() => {
      if (!isConnected) return;

      const events: SocketEvent[] = ['new_order', 'payout_processed', 'reseller_joined'];
      const randomType = events[Math.floor(Math.random() * events.length)];
      
      const event = { type: randomType, timestamp: Date.now() };
      setLastEvent(event);

      // Trigger TanStack Query invalidation based on event type
      if (randomType === 'new_order' || randomType === 'payout_processed') {
        queryClient.invalidateQueries({ queryKey: ['metrics'] });
      }
      
      console.log(`[Socket] Received event: ${randomType}`);
    }, 15000); // Trigger every 15 seconds for visible demo

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [isConnected]);

  return (
    <SocketContext.Provider value={{ lastEvent, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
