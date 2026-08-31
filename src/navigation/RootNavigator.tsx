import React from 'react';
import { LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { RootStackParamList, BottomTabParamList } from './types';
import { DoctorListScreen } from '../features/consultations/screens/DoctorListScreen';
import { DoctorDetailsScreen } from '../features/consultations/screens/DoctorDetailsScreen';
import { BookingFlowScreen } from '../features/consultations/screens/BookingFlowScreen';
import { UpcomingConsultationsScreen } from '../features/consultations/screens/UpcomingConsultationsScreen';
import { ProductListScreen } from '../features/shop/screens/ProductListScreen';
import { ProductDetailsScreen } from '../features/shop/screens/ProductDetailsScreen';
import { CartScreen } from '../features/shop/screens/CartScreen';
import { CheckoutScreen } from '../features/shop/screens/CheckoutScreen';
import { TimelineScreen } from '../features/health-records/screens/TimelineScreen';
import { RecordDetailsScreen } from '../features/health-records/screens/RecordDetailsScreen';
import { SettingsScreen } from '../features/consultations/screens/SettingsScreen';
import { useTheme } from '../theme/ThemeContext';
import { Text } from 'react-native';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<BottomTabParamList>();

import { HeartPulse, ShoppingBag, ClipboardList, CalendarDays, Settings } from 'lucide-react-native';
import { View, StyleSheet, Platform } from 'react-native';

const MainTabsNavigator = () => {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, focused }) => {
          const size = focused ? 24 : 21;
          let IconComponent = HeartPulse;
          if (route.name === 'ShopTab') IconComponent = ShoppingBag;
          else if (route.name === 'HealthRecordsTab') IconComponent = ClipboardList;
          else if (route.name === 'UpcomingTab') IconComponent = CalendarDays;
          else if (route.name === 'SettingsTab') IconComponent = Settings;

          return (
            <View style={tabStyles.iconWrapper}>
              <IconComponent color={color} size={size} strokeWidth={focused ? 2.2 : 1.8} />
              {focused && <View style={[tabStyles.activeDot, { backgroundColor: colors.primary }]} />}
            </View>
          );
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: -4,
          marginBottom: Platform.OS === 'ios' ? 0 : 6,
        },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          height: Platform.OS === 'ios' ? 88 : 68,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          elevation: 15,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
        },
        headerStyle: {
          backgroundColor: colors.surface,
          elevation: 2,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 3,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        },
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
          color: colors.text,
          letterSpacing: 0.3,
        },
        headerTitleAlign: 'center',
        headerTintColor: colors.text,
      })}
    >
      <Tab.Screen
        name="ConsultationsTab"
        component={DoctorListScreen}
        options={{ title: 'Consult', headerTitle: 'Consultations' }}
      />
      <Tab.Screen
        name="ShopTab"
        component={ProductListScreen}
        options={{ title: 'Shop', headerTitle: 'Amrutam Shop' }}
      />
      <Tab.Screen
        name="HealthRecordsTab"
        component={TimelineScreen}
        options={{ title: 'Records', headerTitle: 'Health Timeline' }}
      />
      <Tab.Screen
        name="UpcomingTab"
        component={UpcomingConsultationsScreen}
        options={{ title: 'Bookings', headerTitle: 'Scheduled Consultations' }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsScreen}
        options={{ title: 'Settings', headerTitle: 'App Controls' }}
      />
    </Tab.Navigator>
  );
};

const tabStyles = StyleSheet.create({
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 36,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 4,
  },
});

export const RootNavigator = () => {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.surface,
        },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabsNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="DoctorDetails"
        component={DoctorDetailsScreen}
        options={{ title: 'Doctor Profile' }}
      />
      <Stack.Screen
        name="BookingFlow"
        component={BookingFlowScreen}
        options={{ title: 'Book Slot' }}
      />
      <Stack.Screen
        name="ProductDetails"
        component={ProductDetailsScreen}
        options={{ title: 'Product Details' }}
      />
      <Stack.Screen
        name="Cart"
        component={CartScreen}
        options={{ title: 'Cart' }}
      />
      <Stack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{ title: 'Checkout' }}
      />
      <Stack.Screen
        name="HealthRecordDetails"
        component={RecordDetailsScreen}
        options={{ title: 'Health Record Details' }}
      />
    </Stack.Navigator>
  );
};

// DEEP LINKING CONFIGURATION
export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['amrutam://', 'https://amrutam.co', 'https://*.amrutam.co'],
  config: {
    screens: {
      MainTabs: {
        screens: {
          ConsultationsTab: 'consultations',
          ShopTab: 'shop',
          HealthRecordsTab: 'records',
          UpcomingTab: 'upcoming',
          SettingsTab: 'settings',
        },
      },
      DoctorDetails: 'doctor/:doctorId',
      ProductDetails: 'product/:productId',
      HealthRecordDetails: 'health-record/:recordId',
    },
  },
};
