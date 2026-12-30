import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { Pedometer } from 'expo-sensors';
import { useFitnessStore } from '@/store/useFitnessStore';

export function usePedometerSync() {
  const [isAvailable, setIsAvailable] = useState(false);
  const setTodaySteps = useFitnessStore((s) => s.setTodaySteps);
  const addTodaySteps = useFitnessStore((s) => s.addTodaySteps);

  useEffect(() => {
    if (Platform.OS === 'web') {
      setIsAvailable(false);
      return;
    }

    let subscription: { remove: () => void } | null = null;
    let active = true;

    async function init() {
      try {
        const available = await Pedometer.isAvailableAsync();
        if (!active) return;
        setIsAvailable(available);
        if (!available) return;

        const perm = await Pedometer.requestPermissionsAsync();
        if (!active || !perm.granted) return;

        // Sync historical daily count on iOS (Android may throw; handled cleanly below)
        try {
          const now = new Date();
          const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          const past = await Pedometer.getStepCountAsync(startOfDay, now);
          if (active && past?.steps > 0) {
            setTodaySteps(past.steps);
          }
        } catch {
          // Android doesn't always support getStepCountAsync; delta watch still tracks live steps
        }

        // Track incremental deltas so Android live steps always add cleanly without overwriting local/manual steps
        let lastReading = 0;
        subscription = Pedometer.watchStepCount((result) => {
          if (!active) return;
          const delta = Math.max(0, result.steps - lastReading);
          lastReading = result.steps;
          if (delta > 0) {
            addTodaySteps(delta);
          }
        });
      } catch {
        if (active) setIsAvailable(false);
      }
    }

    void init();

    return () => {
      active = false;
      subscription?.remove();
    };
  }, [setTodaySteps, addTodaySteps]);

  return { isPedometerAvailable: isAvailable };
}
