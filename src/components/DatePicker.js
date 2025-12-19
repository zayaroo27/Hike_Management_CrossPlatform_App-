import React, { useState } from 'react';
import { TouchableOpacity, Text, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function DatePicker({ value, onChange, mode = 'date', placeholder = 'Select date' }) {
  const [show, setShow] = useState(false);
  const handleChange = (event, selectedDate) => {
    setShow(Platform.OS === 'ios');
    if (selectedDate) onChange(selectedDate);
  };
  return (
    <>
      <TouchableOpacity onPress={() => setShow(true)}>
        <Text>{value ? value.toLocaleDateString() : placeholder}</Text>
      </TouchableOpacity>
      {show && (
        <DateTimePicker value={value || new Date()} mode={mode} display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={handleChange} />
      )}
    </>
  );
}