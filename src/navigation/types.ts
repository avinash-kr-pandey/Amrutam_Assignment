import { NavigatorScreenParams, CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

export type BottomTabParamList = {
  ConsultationsTab: undefined;
  ShopTab: undefined;
  HealthRecordsTab: undefined;
  UpcomingTab: undefined;
  SettingsTab: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<BottomTabParamList>;
  DoctorDetails: { doctorId: string };
  BookingFlow: { doctorId: string };
  ProductDetails: { productId: string };
  Cart: undefined;
  Checkout: undefined;
  HealthRecordDetails: { recordId: string };
};

export type ConsultationsTabScreenProps = CompositeScreenProps<
  BottomTabScreenProps<BottomTabParamList, 'ConsultationsTab'>,
  NativeStackScreenProps<RootStackParamList>
>;

export type ShopTabScreenProps = CompositeScreenProps<
  BottomTabScreenProps<BottomTabParamList, 'ShopTab'>,
  NativeStackScreenProps<RootStackParamList>
>;

export type HealthRecordsTabScreenProps = CompositeScreenProps<
  BottomTabScreenProps<BottomTabParamList, 'HealthRecordsTab'>,
  NativeStackScreenProps<RootStackParamList>
>;

