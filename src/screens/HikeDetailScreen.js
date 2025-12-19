import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image, Linking, Alert } from 'react-native';
import { getHike, listObservationsForHike, deleteObservation } from '../db';
// import CustomButton from '../components/CustomButton';
// import CustomInput from '../components/CustomInput';
// import DatePicker from '../components/DatePicker';
// import ImagePicker from '../components/ImagePicker';
export default function HikeDetailScreen({ route, navigation }) {
  const id = route?.params?.id;
  const [hike, setHike] = useState(null);
  const [observations, setObservations] = useState([]);

  const load = async () => {
    const hikeData = await getHike(id);
    setHike(hikeData);
    const obsData = await listObservationsForHike(id);
    setObservations(obsData);
    console.log('Loaded observations for hike:', obsData); // Add this log
  };

  useEffect(() => {
    const unsub = navigation.addListener('focus', load);
    load();
    return unsub;
  }, [navigation]);

  const openInMaps = async () => {
    if (hike?.latitude == null || hike?.longitude == null) return;
    const url = `https://www.google.com/maps/search/?api=1&query=${hike.latitude},${hike.longitude}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Maps unavailable', 'Unable to open maps on this device.');
      }
    } catch (error) {
      console.warn('Failed to open maps', error);
      Alert.alert('Maps unavailable', 'Unable to open maps on this device.');
    }
  };

  if (!hike) return <View style={styles.container}><Text>Loading...</Text></View>;

  const latDisplay = hike.latitude != null ? Number(hike.latitude).toFixed(5) : null;
  const lngDisplay = hike.longitude != null ? Number(hike.longitude).toFixed(5) : null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{hike.name}</Text>
        <TouchableOpacity onPress={() => navigation.navigate('HikeForm', { id: hike.id })}>
          <Text style={styles.link}>Edit</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.meta}>{hike.location} • {hike.date}</Text>
      <Text style={styles.meta}>{hike.lengthKm} km • {hike.difficulty} • Parking: {hike.parkingAvailable ? 'Yes' : 'No'}</Text>
      {hike.latitude != null && hike.longitude != null ? (
        <View style={styles.coordsContainer}>
          <Text style={styles.coordsText}>Lat: {latDisplay} | Lng: {lngDisplay}</Text>
          <TouchableOpacity style={styles.mapButton} onPress={openInMaps}>
            <Text style={styles.mapButtonText}>Open in Maps</Text>
          </TouchableOpacity>
        </View>
      ) : null}
      {hike.photoUri ? (
        <Image source={{ uri: hike.photoUri }} style={styles.photo} />
      ) : null}
      {hike.description ? <Text style={styles.desc}>{hike.description}</Text> : null}
      {hike.extra1 ? <Text style={styles.desc}>Extra 1: {hike.extra1}</Text> : null}
      {hike.extra2 ? <Text style={styles.desc}>Extra 2: {hike.extra2}</Text> : null}

      <View style={styles.sectionHeader}>
        <Text style={styles.subtitle}>Observations</Text>
        <TouchableOpacity onPress={() => navigation.navigate('ObservationForm', { hikeId: id })}>
          <Text style={styles.link}>Add</Text>
        </TouchableOpacity>
      </View>
            <FlatList
        data={observations}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.obsItem}>
            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => navigation.navigate('ObservationDetail', { id: item.id })}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.obsTitle}>{item.observation}</Text>
                <Text style={styles.obsMeta}>{item.observedAt}</Text>
                {item.comments ? <Text style={styles.obsComments}>{item.comments}</Text> : null}
              </View>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => {
                Alert.alert('Delete Observation', 'Are you sure you want to delete this observation?', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                      try {
                        await deleteObservation(item.id);
                        await load();
                      } catch (error) {
                        console.error('Error deleting observation:', error);
                        Alert.alert('Error', `Failed to delete observation: ${error?.message || 'Unknown error'}`);
                      }
                    },
                  },
                ]);
              }}
              style={styles.deleteButton}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={[styles.link, { color: '#d11' }]}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No observations yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '700' },
  link: { color: '#1e88e5' },
  meta: { color: '#666', marginTop: 4 },
  coordsContainer: {
    marginTop: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  coordsText: { color: '#374151', fontWeight: '500' },
  mapButton: { paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#1e88e5', borderRadius: 8 },
  mapButtonText: { color: '#fff', fontWeight: '600' },
  photo: { width: '100%', height: 220, borderRadius: 12, marginTop: 12 },
  desc: { marginTop: 8, color: '#333' },
  sectionHeader: { marginTop: 16, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  subtitle: { fontSize: 18, fontWeight: '600' },
  obsItem: { flexDirection: 'row', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#eee', alignItems: 'center' },
  obsTitle: { fontWeight: '600' },
  obsMeta: { color: '#666', marginTop: 2 },
  obsComments: { marginTop: 4 },
  empty: { color: '#666' },
  deleteButton: { paddingHorizontal: 12, paddingVertical: 6 },
});


