import { createContext, useContext, useState } from 'react';
import { BUILDINGS } from '../utils/constants';
import { todayIsoDate } from '../utils/formatters';

const SlotContext = createContext(null);

export function SlotProvider({ children }) {
  const [building, setBuilding] = useState(BUILDINGS[0]);
  const [date, setDate] = useState(() => todayIsoDate());
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:00');

  return (
    <SlotContext.Provider
      value={{
        building,
        setBuilding,
        date,
        setDate,
        startTime,
        setStartTime,
        endTime,
        setEndTime,
      }}
    >
      {children}
    </SlotContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSlot() {
  const ctx = useContext(SlotContext);
  if (!ctx) {
    throw new Error('useSlot must be used within a SlotProvider');
  }
  return ctx;
}
