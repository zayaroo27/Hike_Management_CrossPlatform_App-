import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';

export default function Thumbnail({ uri, placeholderText = 'Photo' }) {
  return uri ? (
    <Image source={{ uri }} style={styles.image} />
  ) : (
    <View style={styles.placeholder}>
      <Text style={styles.text}>{placeholderText}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { width: 64, height: 64, borderRadius: 12, marginRight: 12 },
  placeholder: { width: 64, height: 64, borderRadius: 12, marginRight: 12, backgroundColor: '#eef2ff', alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 12, color: '#1e88e5' },
});