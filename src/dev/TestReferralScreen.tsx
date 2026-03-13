import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';

const TestReferralScreen = () => {
  const [referrerUserId, setReferrerUserId] = useState('');
  const [refereeUserId, setRefereeUserId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleTestReferral = async () => {
    if (!referrerUserId.trim() || !refereeUserId.trim()) {
      Alert.alert('Error', 'Please enter both user IDs');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const url = `https://drogon.schmooze.tech/v1/referral/test-referral-flow?referrer_user_id=${referrerUserId.trim()}&referee_user_id=${refereeUserId.trim()}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          accept: 'application/json',
          Authorization: 'sdkjsnfjksw',
        },
      });

      const text = await response.text();
      let parsed: string;
      try {
        parsed = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        parsed = text;
      }

      setResult(`Status: ${response.status}\n\n${parsed}`);
    } catch (error) {
      setResult(`Error: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Test Referral Flow</Text>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Referrer User ID</Text>
        <TextInput
          style={styles.input}
          value={referrerUserId}
          onChangeText={setReferrerUserId}
          placeholder="Enter referrer user ID"
          keyboardType="default"
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Referee User ID</Text>
        <TextInput
          style={styles.input}
          value={refereeUserId}
          onChangeText={setRefereeUserId}
          placeholder="Enter referee user ID"
          keyboardType="default"
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleTestReferral}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Test Referral</Text>
        )}
      </TouchableOpacity>

      {result !== null && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultLabel}>Response:</Text>
          <Text style={styles.resultText}>{result}</Text>
        </View>
      )}
    </SafeAreaView>
  );
};

export default TestReferralScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 32,
    color: '#111',
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111',
    backgroundColor: '#f9f9f9',
  },
  button: {
    backgroundColor: '#456B84',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resultContainer: {
    marginTop: 24,
    backgroundColor: '#f0f4f8',
    borderRadius: 10,
    padding: 14,
  },
  resultLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555',
    marginBottom: 8,
  },
  resultText: {
    fontSize: 13,
    color: '#222',
    fontFamily: 'monospace',
  },
});
