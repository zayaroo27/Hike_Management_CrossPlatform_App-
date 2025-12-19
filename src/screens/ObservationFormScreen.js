import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, Image, Platform, ScrollView } from 'react-native';
// DateTimePicker removed - using reusable DatePicker component
import * as ExpoImagePicker from 'expo-image-picker';
import { createObservation } from '../db';
import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import DatePicker from '../components/DatePicker';
import ImagePicker from '../components/ImagePicker';
export default function ObservationFormScreen({ route, navigation }) {
  const hikeId = route?.params?.hikeId;
  const [values, setValues] = useState({
    observationText: '',
    observedAt: new Date().toISOString(),
    comments: '',
    photoUri: null, // Added for photo
  });
  // date picker handled by DatePicker component

  // Request permissions on component mount (use ExpoImagePicker functions)
  useEffect(() => {
    (async () => {
      try {
        const { status } = await ExpoImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission needed', 'Camera roll permissions are required to select photos.');
        }
        const { status: cameraStatus } = await ExpoImagePicker.requestCameraPermissionsAsync();
        if (cameraStatus !== 'granted') {
          Alert.alert('Permission needed', 'Camera permissions are required to take photos.');
        }
      } catch (e) {
        console.warn('Permission request failed', e);
      }
    })();
  }, []);

  const onChange = (field, val) => setValues((v) => ({ ...v, [field]: val }));

  // Date change handled by DatePicker

  const getDateTimeFromString = (dateString) => {
    if (!dateString) return new Date();
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? new Date() : date;
  };

  // Function to pick an image from gallery
  // Image selection handled by ImagePicker component

  const onSubmit = async () => {
    if (!hikeId) {
      Alert.alert('Error', 'Hike ID is missing. Please go back and try again.');
      return;
    }
    if (!values.observationText.trim()) {
      Alert.alert('Required', 'Observation is required.');
      return;
    }
    if (!values.observedAt || !values.observedAt.trim()) {
      Alert.alert('Required', 'Time of the observation is required.');
      return;
    }
    try {
      await createObservation(hikeId, {
        observationText: values.observationText.trim(),
        observedAt: values.observedAt,
        comments: values.comments?.trim() || null,
        photoUri: values.photoUri || null,
      });
      navigation.goBack();
    } catch (error) {
      console.error('Error saving observation:', error);
      Alert.alert('Error', `Failed to save observation: ${error?.message || 'Unknown error'}`);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>Observation *</Text>
      {/* <TextInput style={styles.input} value={values.observationText} onChangeText={(t) => onChange('observationText', t)} placeholder="Saw a fox, trail muddy..." /> */}
      <CustomInput value={values.observationText} onChangeText={(t) => onChange('observationText', t)} placeholder="Saw a fox, trail muddy..." />
      <Text style={styles.label}>Observed at *</Text>
      <TouchableOpacity style={styles.input} onPress={() => setShowDateTimePicker(true)}>
        <Text style={styles.dateText}>
          {values.observedAt ? new Date(values.observedAt).toLocaleString() : 'Select date and time'}
        </Text>
      </TouchableOpacity>
      {/* {showDateTimePicker && (
        <DateTimePicker
          value={getDateTimeFromString(values.observedAt)}
          mode="datetime"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onDateTimeChange}
          maximumDate={new Date()}
        />
      )} */}
      <DatePicker value={getDateTimeFromString(values.observedAt)} onChange={(date) => onChange('observedAt', date.toISOString())} mode="datetime" placeholder="Select date and time" />

      <Text style={styles.label}>Additional comments (optional)</Text>
      {/* <TextInput style={[styles.input, { height: 90 }]} multiline value={values.comments} onChangeText={(t) => onChange('comments', t)} placeholder="Notes" /> */}
      <CustomInput value={values.comments} onChangeText={(t) => onChange('comments', t)} placeholder="Notes" multiline style={{ height: 90 }} />

      <Text style={styles.label}>Photo (optional)</Text>
      {/* <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.photoButton} onPress={pickImage}>
          <Text style={styles.photoButtonText}>Pick from Gallery</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.photoButton} onPress={takePhoto}>
          <Text style={styles.photoButtonText}>Take Photo</Text>
        </TouchableOpacity>
      </View>
      {values.photoUri && (
        <Image source={{ uri: values.photoUri }} style={styles.image} />
      )} */}
      <ImagePicker uri={values.photoUri} onSelect={(uri) => onChange('photoUri', uri)} onRemove={() => onChange('photoUri', null)} />

      {/* <TouchableOpacity style={styles.submit} onPress={onSubmit}>
        <Text style={styles.submitText}>Save Observation</Text>
      </TouchableOpacity> */}
      <CustomButton title="Save Observation" onPress={onSubmit} style={styles.submit} textStyle={styles.submitText} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  label: { marginTop: 12, marginBottom: 6, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 10 },
  photoButton: { backgroundColor: '#f0f0f0', padding: 10, borderRadius: 8, flex: 1, marginHorizontal: 5, alignItems: 'center' },
  photoButtonText: { color: '#333' },
  image: { width: 200, height: 150, marginBottom: 10, alignSelf: 'center' },
  submit: { marginTop: 20, backgroundColor: '#1e88e5', padding: 14, borderRadius: 8, alignItems: 'center' },
  submitText: { color: '#fff', fontWeight: '600' },
  dateText: { color: '#000', fontSize: 16 },
});