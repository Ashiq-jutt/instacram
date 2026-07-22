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
import TextField from '../components/TextField';
import {useAuth} from '../store/AuthContext';
import {colors, radius, shadow, spacing, typography} from '../theme';

export default function LoginScreen({navigation}: any) {
  const {signIn, configured} = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onLogin = async () => {
    if (!configured) {
      Alert.alert(
        'Backend not configured',
        'Add your Supabase URL and anon key in src/config/env.ts. See SUPABASE_SETUP.md.',
      );
      return;
    }
    if (!email.trim() || !password) {
      Alert.alert('Missing info', 'Enter your email and password.');
      return;
    }
    setLoading(true);
    const {error} = await signIn(email.trim(), password);
    setLoading(false);
    if (error) {
      Alert.alert('Login failed', error);
      return;
    }
    navigation.replace('Main');
  };

  return (
    <View style={styles.root}>
      <HeaderWash height={300} colorsOverride={['#B7C0F2', '#C9A9E8', '#F0C6D6']} />
      <SafeAreaView style={{flex: 1}} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={{flex: 1}}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">
            <View style={styles.brand}>
              <View style={styles.logo}>
                <Icon name="aperture" size={34} color={colors.textOnPrimary} />
              </View>
              <Text style={styles.brandName}>Instacram</Text>
              <Text style={styles.brandTag}>Share your world in color</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.title}>Welcome back</Text>
              <Text style={styles.subtitle}>Log in to continue to your feed</Text>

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
                placeholder="••••••••"
                password
                value={password}
                onChangeText={setPassword}
              />

              <TouchableOpacity style={styles.forgot}>
                <Text style={styles.forgotText}>Forgot password?</Text>
              </TouchableOpacity>

              <GradientButton label="Log In" onPress={onLogin} loading={loading} />

              <View style={styles.dividerRow}>
                <View style={styles.line} />
                <Text style={styles.orText}>or continue with</Text>
                <View style={styles.line} />
              </View>

              <View style={styles.socialRow}>
                {['logo-google', 'logo-apple', 'logo-facebook'].map(s => (
                  <TouchableOpacity key={s} style={styles.social}>
                    <Icon name={s} size={24} color={colors.textDark} />
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Don’t have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                <Text style={styles.footerLink}>Sign Up</Text>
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
  scroll: {paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl},
  brand: {alignItems: 'center', marginTop: spacing.xxl, marginBottom: spacing.xl},
  logo: {
    width: 74,
    height: 74,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.button,
  },
  brandName: {...typography.h1, marginTop: spacing.md, color: '#2A2C42'},
  brandTag: {...typography.bodyMuted, marginTop: 2},
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    ...shadow.card,
  },
  title: {...typography.h2},
  subtitle: {...typography.bodyMuted, marginTop: 4, marginBottom: spacing.xl},
  forgot: {alignSelf: 'flex-end', marginBottom: spacing.lg},
  forgotText: {...typography.handle, color: colors.primary, fontWeight: '700'},
  dividerRow: {flexDirection: 'row', alignItems: 'center', marginVertical: spacing.xl},
  line: {flex: 1, height: 1, backgroundColor: colors.divider},
  orText: {...typography.caption, marginHorizontal: spacing.md},
  socialRow: {flexDirection: 'row', justifyContent: 'center'},
  social: {
    width: 58,
    height: 58,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  footer: {flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl},
  footerText: {...typography.body},
  footerLink: {...typography.body, color: colors.primary, fontWeight: '800'},
});
