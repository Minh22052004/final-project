import { createContext, useContext, useState } from 'react';

const STORAGE_KEY = 'auto79_compare_vehicles';
const MAX_COMPARE = 4;

const CompareContext = createContext(null);

const readStored = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, MAX_COMPARE) : [];
  } catch {
    return [];
  }
};

export function CompareProvider({ children }) {
  // Mỗi phần tử gọn nhẹ: { _id, slug, name, thumbnail, minPrice }
  const [compareItems, setCompareItems] = useState(readStored);
  const [notice, setNotice] = useState('');

  const persist = (nextList) => {
    setCompareItems(nextList);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  };

  const isInCompare = (vehicleId) => compareItems.some((item) => item._id === vehicleId);

  const toggleCompare = (vehicle) => {
    setNotice('');
    if (isInCompare(vehicle._id)) {
      persist(compareItems.filter((item) => item._id !== vehicle._id));
      return;
    }
    if (compareItems.length >= MAX_COMPARE) {
      setNotice(`Chỉ có thể so sánh tối đa ${MAX_COMPARE} xe cùng lúc.`);
      return;
    }
    persist([
      ...compareItems,
      {
        _id: vehicle._id,
        slug: vehicle.slug,
        name: vehicle.name,
        thumbnail: vehicle.thumbnail || vehicle.images?.[0] || '',
        minPrice: vehicle.minPrice,
      },
    ]);
  };

  const removeCompare = (vehicleId) => {
    setNotice('');
    persist(compareItems.filter((item) => item._id !== vehicleId));
  };

  const clearCompare = () => {
    setNotice('');
    persist([]);
  };

  return (
    <CompareContext.Provider
      value={{
        compareItems,
        maxCompare: MAX_COMPARE,
        notice,
        clearNotice: () => setNotice(''),
        isInCompare,
        toggleCompare,
        removeCompare,
        clearCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error('useCompare phải được dùng bên trong CompareProvider');
  }
  return ctx;
}