import * as Linking from 'expo-linking';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown, FadeInLeft, FadeInRight } from 'react-native-reanimated';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Text } from '@/components/ui/text';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { profileData, socialLinks } from '@/data/portfolio-data';

function SocialCard({
  item, delay,
}: {
  item: typeof socialLinks[0]; delay: number;
}) {
  return (
    <Animated.View entering={FadeInLeft.delay(delay).springify()}>
      <Pressable
        style={({ pressed }) => [styles.socialCard, pressed && { opacity: 0.8 }]}
        onPress={() => Linking.openURL(item.url).catch(() => {})}>
        <View style={[styles.socialIconWrap, { backgroundColor: item.bgColor }]}>
          <IconSymbol name={item.icon as any} size={20} color={item.color} />
        </View>
        <View style={styles.socialInfo}>
          <Text style={styles.socialLabel}>{item.label}</Text>
          <Text style={styles.socialValue} numberOfLines={1}>{item.value}</Text>
        </View>
        <IconSymbol name="arrow.up.right" size={14} color={Colors.textMuted} />
      </Pressable>
    </Animated.View>
  );
}

export default function ContactScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  function handleSend() {
    if (!name.trim() || !email.trim() || !message.trim()) {
      Alert.alert('Oops', 'Mohon isi semua field terlebih dahulu.');
      return;
    }
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setName('');
      setEmail('');
      setMessage('');
      Alert.alert('Terkirim! 🎉', 'Terima kasih! Saya akan segera membalas pesan kamu.');
    }, 1200);
  }

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <Animated.View entering={FadeInDown.delay(80).springify()} style={styles.header}>
          <Text style={styles.headerTitle}>Get In Touch</Text>
          <Text style={styles.headerSubtitle}>
            Feel free to reach out for collaborations, opportunities, or just a chat about technology!
          </Text>
        </Animated.View>

        {/* Available badge */}
        {profileData.available && (
          <Animated.View entering={FadeInDown.delay(180).springify()} style={styles.availCard}>
            <View style={styles.availDot} />
            <Text style={styles.availText}>
              Currently open to new opportunities & collaborations
            </Text>
          </Animated.View>
        )}

        {/* Social links */}
        <Animated.View entering={FadeInRight.delay(280).springify()} style={styles.section}>
          <Text style={styles.sectionTitle}>Find Me On</Text>
          <View style={styles.socialList}>
            {socialLinks.map((s, i) => (
              <SocialCard key={s.id} item={s} delay={360 + i * 80} />
            ))}
          </View>
        </Animated.View>

        {/* Location */}
        <Animated.View entering={FadeInLeft.delay(480).springify()} style={styles.locationCard}>
          <Text style={styles.locationEmoji}>📍</Text>
          <View>
            <Text style={styles.locationLabel}>Location</Text>
            <Text style={styles.locationValue}>{profileData.location}</Text>
          </View>
        </Animated.View>

        {/* Divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or send a message</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Contact form */}
        <Animated.View entering={FadeInDown.delay(560).springify()} style={styles.form}>
          <Text style={styles.sectionTitle}>Send a Message</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Your Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Nama kamu..."
              placeholderTextColor={Colors.textDim}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="email@example.com"
              placeholderTextColor={Colors.textDim}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Message</Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              placeholder="Ceritakan proyek atau pertanyaan kamu..."
              placeholderTextColor={Colors.textDim}
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.sendBtn,
              pressed && { opacity: 0.85 },
              sending && { opacity: 0.65 },
            ]}
            onPress={handleSend}
            disabled={sending}>
            <IconSymbol name="paperplane.fill" size={15} color="#fff" />
            <Text style={styles.sendText}>{sending ? 'Mengirim...' : 'Kirim Pesan'}</Text>
          </Pressable>
        </Animated.View>

        {/* Footer */}
        <Animated.View entering={FadeInDown.delay(700).springify()} style={styles.footer}>
          <Text style={styles.footerText}>
            © {new Date().getFullYear()} {profileData.name.split(' ').slice(0, 3).join(' ')}. All rights reserved.
          </Text>
        </Animated.View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  content: { paddingTop: 68, paddingHorizontal: Spacing.md },

  header: { marginBottom: Spacing.lg },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.4,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 21,
  },

  availCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(16,185,129,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.25)',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
  },
  availDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.success,
    flexShrink: 0,
  },
  availText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.success,
    flex: 1,
    lineHeight: 18,
  },

  section: { marginBottom: Spacing.xl },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  socialList: { gap: 8 },
  socialCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  socialIconWrap: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialInfo: { flex: 1 },
  socialLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  socialValue: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textSecondary,
  },

  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
  },
  locationEmoji: { fontSize: 24 },
  locationLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  locationValue: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },

  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: Spacing.xl,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.cardBorder },
  dividerText: { fontSize: 12, color: Colors.textMuted },

  form: { marginBottom: Spacing.xl },
  field: { marginBottom: Spacing.md },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: Radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  textarea: { height: 110, paddingTop: 12 },
  sendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    paddingVertical: 14,
    marginTop: 4,
  },
  sendText: { fontSize: 15, fontWeight: '700', color: '#fff' },

  footer: {
    paddingTop: Spacing.md,
    paddingBottom: 4,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 11,
    color: Colors.textDim,
    textAlign: 'center',
  },
});
