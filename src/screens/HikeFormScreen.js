import React, { useEffect, useState } from 'react';
import { View, Text, Switch, TouchableOpacity, Alert, ScrollView, StyleSheet, Image, ActivityIndicator, Platform } from 'react-native';
import * as Location from 'expo-location';
import { createHike, getHike, updateHike } from '../db';
import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import DatePicker from '../components/DatePicker';
import ImagePicker from '../components/ImagePicker';

const difficulties = ['Easy', 'Moderate', 'Hard'];

export default function HikeFormScreen({ navigation, route }) {
  const id = route?.params?.id;
  const isEdit = Boolean(id);
  const [values, setValues] = useState({
    name: '',
    location: '',
    date: new Date().toISOString().slice(0, 10),
    parkingAvailable: false,
    lengthKm: '',
    difficulty: 'Moderate',
    description: '',
    extra1: '',
    extra2: '',
    photoUri: '',
    latitude: '',
    longitude: '',
  });
  const [locating, setLocating] = useState(false);
  // date picker is handled by the reusable DatePicker component

  useEffect(() => {
    if (isEdit) {
      getHike(id).then((h) => {
        if (h) setValues({
          name: h.name,
          location: h.location,
          date: h.date,
          parkingAvailable: h.parkingAvailable,
          lengthKm: String(h.lengthKm),
          difficulty: h.difficulty,
          description: h.description ?? '',
          extra1: h.extra1 ?? '',
          extra2: h.extra2 ?? '',
          photoUri: h.photoUri ?? '',
          latitude: h.latitude != null ? String(h.latitude) : '',
          longitude: h.longitude != null ? String(h.longitude) : '',
        });
      });
    }
  }, [id, isEdit]);

  const onChange = (field, val) => setValues((v) => ({ ...v, [field]: val }));

  // Date selection handled below with DatePicker

  const getDateFromString = (dateString) => {
    if (!dateString) return new Date();
    const date = new Date(dateString + 'T00:00:00');
    return isNaN(date.getTime()) ? new Date() : date;
  };

  const validate = () => {
    const required = [
      ['name', 'Name of hike'],
      ['location', 'Location'],
      ['date', 'Date'],
      ['lengthKm', 'Length of the hike'],
      ['difficulty', 'Level of difficulty'],
    ];
    const missing = required.filter(([k]) => !String(values[k]).trim());
    if (missing.length) {
      Alert.alert('Missing required fields', missing.map(([, label]) => `• ${label}`).join('\n'));
      return false;
    }
    return true;
  };

    const onSubmit = async () => {
    console.log('onSubmit called');
    const isValid = validate();
    console.log('Validation result:', isValid);
    if (!isValid) {
      console.log('Validation failed - check required fields');
      return;
    }
    const payload = {
      name: values.name.trim(),
      location: values.location.trim(),
      date: values.date.trim(),
      parkingAvailable: values.parkingAvailable,
      lengthKm: values.lengthKm ? Number(values.lengthKm) : 0,
      difficulty: values.difficulty,
      description: values.description?.trim() || null,
      extra1: values.extra1?.trim() || null,
      extra2: values.extra2?.trim() || null,
      photoUri: values.photoUri?.trim() || null,
      latitude: values.latitude ? (values.latitude.trim() ? Number(values.latitude) : null) : null,
      longitude: values.longitude ? (values.longitude.trim() ? Number(values.longitude) : null) : null,
    };
    console.log('Payload:', payload);
    console.log('Is Edit:', isEdit);
    console.log('ID:', id);
    try {
      if (isEdit) {
        if (!id) {
          Alert.alert('Error', 'Hike ID is missing. Cannot update.');
          return;
        }
        await updateHike(id, payload);
        console.log('Hike updated successfully');
      } else {
        const newId = await createHike(payload);
        console.log('Hike created with ID:', newId);
      }
      navigation.goBack();
    } catch (error) {
      console.error('Error saving hike:', error);
      console.error('Error message:', error?.message);
      console.error('Error stack:', error?.stack);
      Alert.alert('Error', `Failed to save hike: ${error?.message || error?.toString() || 'Unknown error'}`);
    }
  };

  const openImagePicker = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Camera roll permissions are required to select photos.');
        return;
      }
      
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      
      if (result && !result.canceled && result.assets && result.assets.length > 0) {
        onChange('photoUri', result.assets[0].uri);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', `Unable to open image picker: ${error?.message || 'Please try again'}`);
    }
  };

  const openCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Camera permissions are required to take photos.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      if (!result.canceled && result.assets?.length) {
        onChange('photoUri', result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error opening camera:', error);
      Alert.alert('Error', 'Failed to open camera. Please try again.');
    }
  };

 const useCurrentLocation = async () => {
  try {
    setLocating(true);
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Location permission is needed to fetch your position.');
      return;
    }
    const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const { latitude, longitude } = position.coords;
    onChange('latitude', latitude.toFixed(6));
    onChange('longitude', longitude.toFixed(6));
    if (!values.location.trim()) {
      const geocode = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (geocode?.length) {
        const { city, region, country, name, district, street } = geocode[0];
        // Filter out Plus Codes (e.g., V5MV+QH7) from name if it matches the pattern
        const isPlusCode = name && /^[A-Z0-9]+\+[A-Z0-9]+$/.test(name.split(',')[0].trim());
        const filteredName = isPlusCode ? null : name;
        const parts = [filteredName, street, district, city, region, country].filter(Boolean);
        if (parts.length) {
          onChange('location', parts.join(', '));
        }
      }
    }
  } catch (error) {
    console.warn('Failed to retrieve location', error);
    Alert.alert('Location error', 'Unable to fetch current location. Please try again or enter it manually.');
  } finally {
    setLocating(false);
  }
};

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>Name of hike *</Text>
      <CustomInput value={values.name} onChangeText={(t) => onChange('name', t)} placeholder="Snowdon" style={styles.input} />

      <Text style={styles.label}>Location *</Text>
      <CustomInput style={styles.input} value={values.location} onChangeText={(t) => onChange('location', t)} placeholder="Wales, UK" />
      <View style={styles.row}>
        <TouchableOpacity style={[styles.locationAction, locating && { opacity: 0.6 }]} onPress={useCurrentLocation} disabled={locating}>
          {locating ? <ActivityIndicator size="small" color="#1e88e5" /> : <Text style={styles.locationActionText}>Use current location</Text>}
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Date *</Text>
      <DatePicker value={getDateFromString(values.date)} onChange={(d) => onChange('date', d.toISOString().slice(0, 10))} mode="date" placeholder="Select date" />

      <View style={styles.row}>
        <Text style={styles.labelInline}>Parking available *</Text>
        <Switch value={values.parkingAvailable} onValueChange={(v) => onChange('parkingAvailable', v)} />
      </View>

      <Text style={styles.label}>Length (km) *</Text>
      <CustomInput style={styles.input} value={values.lengthKm} onChangeText={(t) => onChange('lengthKm', t)} keyboardType="numeric" placeholder="12.5" />

      <Text style={styles.label}>Level of difficulty *</Text>
      <View style={styles.tagsRow}>
        {difficulties.map((d) => (
          <TouchableOpacity
            key={d}
            style={[styles.tag, values.difficulty === d && styles.tagSelected]}
            onPress={() => onChange('difficulty', d)}
          >
            <Text style={[styles.tagText, values.difficulty === d && styles.tagTextSelected]}>{d}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Description (optional)</Text>
      <CustomInput style={[styles.input, { height: 90 }]} value={values.description} onChangeText={(t) => onChange('description', t)} placeholder="Notes about the hike" multiline />

      <Text style={styles.label}>Extra field 1 (optional)</Text>
      <CustomInput style={styles.input} value={values.extra1} onChangeText={(t) => onChange('extra1', t)} placeholder="e.g., weather expectations" />

      <Text style={styles.label}>Extra field 2 (optional)</Text>
      <CustomInput style={styles.input} value={values.extra2} onChangeText={(t) => onChange('extra2', t)} placeholder="e.g., companions" />

      <Text style={styles.label}>Latitude (optional)</Text>
      <CustomInput style={styles.input} value={values.latitude} onChangeText={(t) => onChange('latitude', t)} placeholder="51.1789" keyboardType="numeric" />

      <Text style={styles.label}>Longitude (optional)</Text>
      <CustomInput style={styles.input} value={values.longitude} onChangeText={(t) => onChange('longitude', t)} placeholder="-1.8262" keyboardType="numeric" />

      <Text style={styles.label}>Photo (optional)</Text>
      <ImagePicker uri={values.photoUri} onSelect={(uri) => onChange('photoUri', uri)} onRemove={() => onChange('photoUri', '')} />

      <CustomButton title={isEdit ? 'Save Changes' : 'Add Hike'} onPress={onSubmit} style={styles.submit} textStyle={styles.submitText} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#fff' },
  label: { marginTop: 12, marginBottom: 6, fontWeight: '600' },
  labelInline: { fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  locationAction: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#e3f2fd',
    alignItems: 'center',
  },
  locationActionText: { color: '#1e88e5', fontWeight: '600' },
  tagsRow: { flexDirection: 'row', marginTop: 6 },
  tag: { paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: '#aaa', borderRadius: 16, marginRight: 8 },
  tagSelected: { backgroundColor: '#1e88e5', borderColor: '#1e88e5' },
  tagText: { color: '#333' },
  tagTextSelected: { color: '#fff' },
  photoPreviewContainer: { marginTop: 8 },
  photoPreview: { width: '100%', height: 200, borderRadius: 12 },
  removePhotoBtn: { marginTop: 8, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#f44336' },
  removePhotoText: { color: '#fff', fontWeight: '600' },
  photoPlaceholder: { color: '#666', marginBottom: 8 },
  photoButtons: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  photoAction: { backgroundColor: '#f1f5f9', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8, marginRight: 12, marginBottom: 12 },
  photoActionText: { color: '#1e88e5', fontWeight: '600' },
  submit: { marginTop: 20, backgroundColor: '#1e88e5', padding: 14, borderRadius: 8, alignItems: 'center' },
  submitText: { color: '#fff', fontWeight: '600' },
  dateText: { color: '#000', fontSize: 16 },
});


