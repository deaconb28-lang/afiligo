import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { AppState } from 'react-native';
import { cancelAnimation, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

export function usePulse() {
  const value = useSharedValue(0);
  const quiet = useReducedMotion();
  useFocusEffect(useCallback(()=>{
    if (quiet) return;
    const run = (state:string) => {
      cancelAnimation(value);
      if (state==='active') value.set(withRepeat(withTiming(1,{duration:1700}),-1,true));
    };
    run(AppState.currentState ?? 'active');
    const sub=AppState.addEventListener('change',run);
    return ()=>{sub.remove();cancelAnimation(value);};
  },[quiet,value]));
  return value;
}
