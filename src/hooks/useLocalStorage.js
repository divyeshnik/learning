import { useCallback, useEffect, useRef, useState } from 'react';

export function useLocalStorage(key, initialValue) {
  const initialRef = useRef(initialValue);

  const readValue = useCallback(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item !== null) {
        return JSON.parse(item);
      }
    } catch {
      // Ignore storage access or malformed JSON errors
    }
    const fallback = initialRef.current;
    return typeof fallback === 'function' ? fallback() : fallback;
  }, [key]);

  const [storedValue, setStoredValue] = useState(readValue);

  const setValue = useCallback(
    (value) => {
      setStoredValue((prev) => {
        const nextValue = typeof value === 'function' ? value(prev) : value;
        try {
          window.localStorage.setItem(key, JSON.stringify(nextValue));
        } catch {
          // Ignore quota or private-browsing storage write errors
        }
        return nextValue;
      });
    },
    [key]
  );

  useEffect(() => {
    function handleStorage(event) {
      if (event.key !== key) return;
      try {
        if (event.newValue !== null) {
          setStoredValue(JSON.parse(event.newValue));
        } else {
          const fallback = initialRef.current;
          setStoredValue(typeof fallback === 'function' ? fallback() : fallback);
        }
      } catch {
        // Ignore malformed cross-tab value
      }
    }

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [key]);

  return [storedValue, setValue];
}
