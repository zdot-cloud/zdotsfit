import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { Pedometer } from 'expo-sensors';
import { useFitnessStore } from '@/store/useFitnessStore';

export function usePedometerSync() {
  const [isAvailable, setIsAvailable] = useState(false);
  const setTodaySteps = useFitnessStore((s) => s.setTodaySteps);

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

        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        let baseSteps = 0;

        try {
          const past = await Pedometer.getStepCountAsync(startOfDay, now);
          if (active && past?.steps) {
            baseSteps = past.steps;
            setTodaySteps(baseSteps);
          }
        } catch {
          // Android may not support getStepCountAsync; watchStepCount still works
        }

        subscription = Pedometer.watchStepCount((result) => {
          if (active) {
            setTodaySteps(baseSteps + result.steps);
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
  }, [setTodaySteps]);

  return { isPedometerAvailable: isAvailable };
}
