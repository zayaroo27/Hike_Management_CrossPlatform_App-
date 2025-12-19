import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { getObservation } from '../db';
import CustomButton from '../components/CustomButton';

export default function ObservationDetailScreen({ route, navigation }) {
  const observationId = route?.params?.id;
  const [observation, setObservation] = useState(null);

  useEffect(() => {
    const load = async () => {
      const obs = await getObservation(observationId);
      console.log('Loaded observation:', obs);
      console.log('Raw observedAt:', obs?.observedAt);
      setObservation(obs);
    };
    load();
  }, [observationId]);

  // Safe date formatting
  const formattedDate = (() => {
    if (!observation) return 'Loading...';
    try {
      const date = new Date(observation.observedAt);
      if (isNaN(date.getTime())) {
        console.log('Invalid date detected:', observation.observedAt);
        return observation.observedAt || 'Unknown date';
      }
      const formatted = date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
      return formatted;
    } catch (error) {
      console.error('Error formatting date:', error);
      return observation.observedAt || 'Unknown date';
    }
  })();

  if (!observation) return <View style={styles.container}><Text>Loading...</Text></View>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{observation.observation}</Text>
      <Text style={styles.meta}>Observed at: {formattedDate}</Text>
      {observation.comments ? <Text style={styles.comments}>{observation.comments}</Text> : null}
      {observation.photoUri ? (
        <Image source={{ uri: observation.photoUri }} style={styles.photo} />
      ) : (
        <Text style={styles.noPhoto}>No photo attached.</Text>
      )}
      <CustomButton title="Back" onPress={() => navigation.goBack()} style={styles.backButton} textStyle={styles.backButtonText} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
  meta: { color: '#666', marginBottom: 8 },
  comments: { marginBottom: 16 },
  photo: { width: '100%', height: 300, borderRadius: 12, marginBottom: 16 },
  noPhoto: { color: '#666', marginBottom: 16 },
  backButton: { backgroundColor: '#1e88e5', padding: 14, borderRadius: 8, alignItems: 'center' },
  backButtonText: { color: '#fff', fontWeight: '600' },
});