import React from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { useTheme } from '@/theme/ThemeContext';
import type { GpsRouteMapProps } from '@/components/GpsRouteMap';

const DEFAULT_REGION = {
  latitude: 23.8103,
  longitude: 90.4125,
  latitudeDelta: 0.012,
  longitudeDelta: 0.012,
};

export function GpsRouteMap({ route, height = 240 }: GpsRouteMapProps) {
  const { theme } = useTheme();
  const latest = route[route.length - 1];

  const region = latest
    ? {
        latitude: latest.latitude,
        longitude: latest.longitude,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      }
    : DEFAULT_REGION;

  return (
    <View
      style={[
        styles.container,
        {
          height,
          borderColor: theme.border,
          backgroundColor: theme.surface,
        },
      ]}
    >
      <MapView
        style={StyleSheet.absoluteFill}
        region={region}
        userInterfaceStyle={theme.mode}
        showsUserLocation
        showsCompass={false}
      >
        {route.length > 1 ? (
          <Polyline
            coordinates={route.map((p) => ({
              latitude: p.latitude,
              longitude: p.longitude,
            }))}
            strokeColor={theme.sky}
            strokeWidth={4}
          />
        ) : null}
        {latest ? (
          <Marker
            coordinate={{
              latitude: latest.latitude,
              longitude: latest.longitude,
            }}
            pinColor={theme.emerald}
          />
        ) : null}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
});
