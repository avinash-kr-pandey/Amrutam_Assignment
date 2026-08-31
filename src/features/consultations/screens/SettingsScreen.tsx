import React from 'react';
import { StyleSheet, Text, View, Switch, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { Card, Button } from '../../../components/DesignSystem';
import { useToast } from '../../../components/Toast';
import { resetSession } from '../../../api/client';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { clearOfflineQueue } from '../slices/consultationSlice';
import { syncOfflineQueue } from '../../../store/syncEngine';

export const SettingsScreen: React.FC = () => {
  const { colors, theme, toggleTheme, isDark } = useTheme();
  const { showToast } = useToast();
  const dispatch = useDispatch();

  const offlineQueue = useSelector((state: RootState) => state.consultations.offlineQueue);

  const handleResetSession = () => {
    resetSession();
    showToast('Mock session has been reset!', 'info');
  };

  const handleClearQueue = () => {
    dispatch(clearOfflineQueue());
    showToast('Offline queue cleared!', 'info');
  };

  const handleSyncQueue = () => {
    syncOfflineQueue(showToast);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>Settings & Dev Tools</Text>

        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Preferences</Text>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.text }]}>Dark Mode</Text>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={isDark ? colors.secondary : '#f4f3f4'}
            />
          </View>
        </Card>

        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Offline Sync Queue</Text>
          <View style={styles.queueStats}>
            <Text style={[styles.statsText, { color: colors.text }]}>
              Pending Offline Bookings: <Text style={{ fontWeight: 'bold', color: colors.primary }}>{offlineQueue.length}</Text>
            </Text>
          </View>

          <View style={styles.actionButtons}>
            <Button
              title="Sync Queue Now"
              onPress={handleSyncQueue}
              disabled={offlineQueue.length === 0}
              style={{ marginBottom: 10 }}
            />
            <Button
              title="Clear Queue"
              onPress={handleClearQueue}
              variant="outline"
              disabled={offlineQueue.length === 0}
              textStyle={{ color: colors.error }}
            />
          </View>
        </Card>

        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Mock API Simulator</Text>
          <Text style={[styles.descText, { color: colors.textSecondary }]}>
            Simulate server side events like resetting the user session expiration clock.
          </Text>
          <Button
            title="Reset Mock Session"
            onPress={handleResetSession}
            variant="outline"
            style={{ marginTop: 12 }}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    padding: 16,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 16,
  },
  card: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  queueStats: {
    marginVertical: 6,
  },
  statsText: {
    fontSize: 14,
  },
  actionButtons: {
    marginTop: 14,
  },
  descText: {
    fontSize: 13,
    lineHeight: 18,
  },
});
