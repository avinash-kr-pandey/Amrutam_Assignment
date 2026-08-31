import React from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { Avatar, Button, Card } from '../../../components/DesignSystem';
import { generateDoctor } from '../data/mockDoctors';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import { perfMonitor } from '../../../utils/perfMonitor';

type Props = NativeStackScreenProps<RootStackParamList, 'DoctorDetails'>;

export const DoctorDetailsScreen: React.FC<Props> = ({ route, navigation }) => {
  const { doctorId } = route.params;
  const { colors } = useTheme();

  // Extract ID number
  const idNum = parseInt(doctorId.replace('doc-', ''), 10) || 1;

  // Measure doctor details fetch performance
  const doctor = React.useMemo(() => {
    perfMonitor.startTimer(`load_doctor_details_${doctorId}`);
    const doc = generateDoctor(idNum);
    perfMonitor.stopTimer(`load_doctor_details_${doctorId}`);
    return doc;
  }, [idNum, doctorId]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerCard}>
          <Avatar name={doctor.name} size={90} />
          <Text style={[styles.name, { color: colors.text }]}>{doctor.name}</Text>
          <Text style={[styles.spec, { color: colors.primary }]}>{doctor.specialization}</Text>
          
          <View style={styles.statRow}>
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: colors.text }]}>⭐ {doctor.rating}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Rating</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: colors.text }]}>{doctor.experience} yrs</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Experience</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: colors.text }]}>₹{doctor.consultationFee}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Fee</Text>
            </View>
          </View>
        </View>

        <Card style={styles.detailsCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Biography</Text>
          <Text style={[styles.bioText, { color: colors.textSecondary }]}>{doctor.bio}</Text>

          <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 16 }]}>Languages</Text>
          <Text style={[styles.detailValue, { color: colors.text }]}>
            {doctor.languages.join(', ')}
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 16 }]}>Location & Mode</Text>
          <Text style={[styles.detailValue, { color: colors.text }]}>
            Mode: {doctor.mode} ({doctor.location})
          </Text>
        </Card>

        <Card style={styles.detailsCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Availability Info</Text>
          <Text style={[styles.detailValue, { color: colors.textSecondary }]}>
            Consultations available on: {doctor.availability.join(', ')}
          </Text>
        </Card>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <View style={{ width: '100%', maxWidth: 700 }}>
          <Button
            title="Book Appointment"
            onPress={() => navigation.navigate('BookingFlow', { doctorId: doctor.id })}
            accessibilityLabel="Proceed to book slot"
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
  headerCard: {
    alignItems: 'center',
    paddingVertical: 24,
    backgroundColor: 'transparent',
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 12,
  },
  spec: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 4,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 20,
    backgroundColor: 'rgba(24, 94, 78, 0.04)',
    borderRadius: 12,
    paddingVertical: 12,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statVal: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
  },
  detailsCard: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  bioText: {
    fontSize: 14,
    lineHeight: 20,
  },
  detailValue: {
    fontSize: 14,
    lineHeight: 18,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopWidth: 1,
    alignItems: 'center',
  },
});
