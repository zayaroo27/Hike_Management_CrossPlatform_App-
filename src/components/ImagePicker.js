import React from 'react';
import { View, TouchableOpacity, Text, Image, StyleSheet, Alert } from 'react-native';
import * as ExpoImagePicker from 'expo-image-picker'; // Renamed to avoid conflict

export default function ImagePicker({ uri, onSelect, onRemove }) {
  const pickImage = async () => {
    const { status } = await ExpoImagePicker.requestMediaLibraryPermissionsAsync(); // Updated usage
    if (status !== 'granted') {
      Alert.alert('Permission denied', 'Camera roll permissions are required.');
      return;
    }
    const result = await ExpoImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [4, 3], quality: 1 }); // Updated usage
    if (!result.canceled) onSelect(result.assets[0].uri);
  };

  const takePhoto = async () => {
    const { status } = await ExpoImagePicker.requestCameraPermissionsAsync(); // Updated usage
    if (status !== 'granted') {
      Alert.alert('Permission denied', 'Camera permissions are required.');
      return;
    }
    const result = await ExpoImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [4, 3], quality: 1 }); // Updated usage
    if (!result.canceled) onSelect(result.assets[0].uri);
  };

  return (
    <View>
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.photoButton} onPress={pickImage}>
          <Text style={styles.photoButtonText}>Pick from Gallery</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.photoButton} onPress={takePhoto}>
          <Text style={styles.photoButtonText}>Take Photo</Text>
        </TouchableOpacity>
      </View>
      {uri && (
        <Image source={{ uri }} style={styles.image} />
      )}
      {uri && (
        <TouchableOpacity style={styles.removeButton} onPress={onRemove}>
          <Text style={styles.removeText}>Remove Photo</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  buttonRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 10 },
  photoButton: { backgroundColor: '#f0f0f0', padding: 10, borderRadius: 8, flex: 1, marginHorizontal: 5, alignItems: 'center' },
  photoButtonText: { color: '#333' },
  image: { width: 200, height: 150, marginBottom: 10, alignSelf: 'center' },
  removeButton: { alignSelf: 'center', padding: 10 },
  removeText: { color: '#d11' },
});