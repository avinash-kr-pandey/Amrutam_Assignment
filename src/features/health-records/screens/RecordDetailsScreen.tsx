import React from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, Image, TouchableOpacity, Linking, Alert } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { Card, Button } from '../../../components/DesignSystem';
import { generateRecord } from '../data/mockRecords';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import { perfMonitor } from '../../../utils/perfMonitor';
import { logger } from '../../../utils/logger';

type Props = NativeStackScreenProps<RootStackParamList, 'HealthRecordDetails'>;

export const RecordDetailsScreen: React.FC<Props> = ({ route, navigation }) => {
  const { recordId } = route.params;
  const { colors } = useTheme();

  const idNum = parseInt(recordId.replace('rec-', ''), 10) || 1;

  const record = React.useMemo(() => {
    perfMonitor.startTimer(`load_record_details_${recordId}`);
    const rec = generateRecord(idNum);
    perfMonitor.stopTimer(`load_record_details_${recordId}`);
    return rec;
  }, [idNum, recordId]);

  const handleOpenAttachment = async () => {
    if (!record.attachmentUrl) {
      Alert.alert('No Attachment', 'There is no attachment associated with this health record.');
      return;
    }
    
    try {
      logger.info(`RecordDetails: Opening attachment URL: ${record.attachmentUrl}`);
      const supported = await Linking.canOpenURL(record.attachmentUrl);
      if (supported) {
        await Linking.openURL(record.attachmentUrl);
      } else {
        Alert.alert('Unsupported URL', `Unable to open attachment URL: ${record.attachmentUrl}`);
      }
    } catch (error) {
      logger.error('RecordDetails: Failed to open attachment URL', error);
      Alert.alert('Error', 'An error occurred while trying to open the attachment.');
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Card style={styles.card}>
          <Text style={[styles.typeText, { color: colors.primary }]}>{record.type.toUpperCase()}</Text>
          <Text style={[styles.title, { color: colors.text }]}>{record.title}</Text>
          
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Provider</Text>
              <Text style={[styles.metaVal, { color: colors.text }]}>{record.provider}</Text>
            </View>
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Date</Text>
              <Text style={[styles.metaVal, { color: colors.text }]}>{record.date}</Text>
            </View>
          </View>

          <View style={styles.tagsRow}>
            {record.tags.map((tag) => (
              <View key={tag} style={[styles.tagBadge, { backgroundColor: colors.primaryLight }]}>
                <Text style={[styles.tagText, { color: colors.primary }]}>#{tag}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Clinical Notes</Text>
          <Text style={[styles.notesText, { color: colors.textSecondary }]}>{record.notes}</Text>
        </Card>

        {record.attachmentUrl && (
          <Card style={styles.card}>
            <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 12 }]}>
              Attachment Preview ({record.attachmentType?.toUpperCase()})
            </Text>

            {record.attachmentType === 'image' ? (
              <View style={styles.previewContainer}>
                <Image
                  source={{ uri: record.attachmentUrl }}
                  style={styles.imagePreview}
                  resizeMode="cover"
                />
              </View>
            ) : (
              <View style={[styles.pdfMockContainer, { backgroundColor: colors.border }]}>
                <Text style={{ fontSize: 48, marginBottom: 8 }}>📄</Text>
                <Text style={[styles.pdfText, { color: colors.text }]}>Secure PDF Medical Report</Text>
                <Text style={[styles.pdfSubtext, { color: colors.textSecondary }]}>
                  Referenced Ref #{record.id}
                </Text>
              </View>
            )}

            <Button
              title="Open Attachment"
              onPress={handleOpenAttachment}
              variant="outline"
              style={{ marginTop: 12 }}
            />
          </Card>
        )}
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
  },
  card: {
    marginBottom: 16,
  },
  typeText: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 6,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  metaLabel: {
    fontSize: 11,
    marginBottom: 2,
  },
  metaVal: {
    fontSize: 13,
    fontWeight: '600',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },
  tagBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginRight: 8,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  notesText: {
    fontSize: 13,
    lineHeight: 18,
  },
  previewContainer: {
    height: 180,
    width: '100%',
    borderRadius: 8,
    overflow: 'hidden',
  },
  imagePreview: {
    height: '100%',
    width: '100%',
  },
  pdfMockContainer: {
    height: 150,
    width: '100%',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdfText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  pdfSubtext: {
    fontSize: 11,
    marginTop: 2,
  },
});
