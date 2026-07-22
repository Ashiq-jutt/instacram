import React, {useState} from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import GradientButton from '../components/GradientButton';
import HeaderWash from '../components/HeaderWash';
import Icon from '../components/Icon';
import RoundButton from '../components/RoundButton';
import TextField from '../components/TextField';
import {useAuth} from '../store/AuthContext';
import {colors, radius, shadow, spacing, typography} from '../theme';

export default function SignupScreen({navigation}: any) {
  const {signUp, configured} = useAuth();
  const [agree, setAgree] = useState(true);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSignup = async () => {
    if (!configured) {
      Alert.alert(
        'Backend not configured',
        'Add your Supabase URL and anon key in src/config/env.ts. See SUPABASE_SETUP.md.',
      );
      return;
    }
    if (!fullName.trim() || !username.trim() || !email.trim() || password.length < 6) {
      Alert.alert('Check your details', 'Fill every field; password needs 6+ characters.');
      return;
    }
    if (!agree) {
      Alert.alert('Terms', 'Please accept the Terms & Privacy Policy.');
      return;
    }
    setLoading(true);
    const {error} = await signUp({
      email: email.trim(),
      password,
      username: username.trim().replace(/^@/, ''),
      fullName: fullName.trim(),
    });
    setLoading(false);
    if (error) {
      Alert.alert('Sign up failed', error);
      return;
    }
    // If email confirmation is off, session is active immediately.
    Alert.alert('Welcome!', 'Your account is ready.', [
      {text: 'Continue', onPress: () => navigation.replace('Main')},
    ]);
  };

  return (
    <View style={styles.root}>
      <HeaderWash height={280} colorsOverride={['#B7C0F2', '#C9A9E8', '#F0C6D6']} />
      <SafeAreaView style={{flex: 1}} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={{flex: 1}}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.topBar}>
            <RoundButton icon="chevron-back" onPress={() => navigation.goBack()} />
          </View>
          <ScrollView
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">
            <Text style={styles.headline}>Create account</Text>
            <Text style={styles.sub}>Join Instacram and start sharing</Text>

            <View style={styles.card}>
              <TextField
                label="Full name"
                icon="person-outline"
                placeholder="Catherine Doe"
                value={fullName}
                onChangeText={setFullName}
              />
              <TextField
                label="Username"
                icon="at-outline"
                placeholder="Catherine13"
                autoCapitalize="none"
                value={username}
                onChangeText={setUsername}
              />
              <TextField
                label="Email"
                icon="mail-outline"
                placeholder="you@example.com"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
              <TextField
                label="Password"
                icon="lock-closed-outline"
                placeholder="Create a password"
                password
                value={password}
                onChangeText={setPassword}
              />

              <TouchableOpacity
                style={styles.agreeRow}
                activeOpacity={0.8}
                onPress={() => setAgree(a => !a)}>
                <View style={[styles.checkbox, agree && styles.checkboxOn]}>
                  {agree && <Icon name="checkmark" size={16} color={colors.textOnPrimary} />}
                </View>
                <Text style={styles.agreeText}>
                  I agree to the <Text style={styles.link}>Terms</Text> &{' '}
                  <Text style={styles.link}>Privacy Policy</Text>
                </Text>
              </TouchableOpacity>

              <GradientButton
                label="Sign Up"
                onPress={onSignup}
                loading={loading}
                style={{marginTop: spacing.sm}}
              />
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={styles.footerLink}>Log In</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: colors.background},
  topBar: {paddingHorizontal: spacing.xl, paddingTop: spacing.sm},
  scroll: {paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl, paddingTop: spacing.md},
  headline: {...typography.h1, color: '#2A2C42'},
  sub: {...typography.body, color: colors.textBody, marginTop: 4, marginBottom: spacing.xl},
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    ...shadow.card,
  },
  agreeRow: {flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg},
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.divider,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  checkboxOn: {backgroundColor: colors.primary, borderColor: colors.primary},
  agreeText: {...typography.handle, flex: 1, color: colors.textBody},
  link: {color: colors.primary, fontWeight: '700'},
  footer: {flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl},
  footerText: {...typography.body},
  footerLink: {...typography.body, color: colors.primary, fontWeight: '800'},
});
