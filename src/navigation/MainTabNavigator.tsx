import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../hooks/useTheme';
import { MyRidesScreen } from '../screens/MyRidesScreen';
import { PostRideScreen } from '../screens/PostRideScreen';
import { ProfileSettingsScreen } from '../screens/ProfileSettingsScreen';
import { RideFeedScreen } from '../screens/RideFeedScreen';
import { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabNavigator() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      backBehavior="initialRoute"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          height: 60 + insets.bottom,
          paddingBottom: Math.max(8, insets.bottom),
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        tabBarIcon: ({ color, size, focused }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'car-outline';
          if (route.name === 'Feed') {
            iconName = focused ? 'compass' : 'compass-outline';
          } else if (route.name === 'Post') {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          } else if (route.name === 'MyRides') {
            iconName = focused ? 'car-sport' : 'car-sport-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person-circle' : 'person-circle-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Feed" component={RideFeedScreen} options={{ title: 'Rides' }} />
      <Tab.Screen
        name="Post"
        component={PostRideScreen}
        options={{ title: 'Post Ride' }}
      />
      <Tab.Screen
        name="MyRides"
        component={MyRidesScreen}
        options={{ title: 'My Rides' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileSettingsScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
}
