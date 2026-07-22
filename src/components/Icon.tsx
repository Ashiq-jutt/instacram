import React from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';

type Props = {
  name: string;
  size?: number;
  color?: string;
  style?: any;
};

/**
 * Thin wrapper around Ionicons so the rest of the app imports a single
 * `Icon` and we can swap the underlying set in one place.
 */
export default function Icon({name, size = 24, color = '#1B1D2A', style}: Props) {
  return <Ionicons name={name} size={size} color={color} style={style} />;
}
