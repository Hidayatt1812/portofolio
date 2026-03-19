import * as Linking from 'expo-linking';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Text } from '@/components/ui/text';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { profileImages, projectImages } from '@/data/images';
import { profileData, projectsData, socialLinks, statsData } from '@/data/portfolio-data';

// ── Profile gallery with animated glow rings ──────────────────────────────────
function ProfileGallery() {
  const [activeIdx, setActiveIdx] = useState(0);
  const ring1Scale = useSharedValue(1);
  const ring2Scale = useSharedValue(1);

  useEffect(() => {
    ring1Scale.value = withRepeat(withTiming(1.14, { duration: 2200 }), -1, true);
    ring2Scale.value = withRepeat(withTiming(1.07, { duration: 1700 }), -1, true);
  }, [ring1Scale, ring2Scale]);

  const ring1Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring1Scale.value }],
    opacity: 0.22,
  }));
  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.value }],
    opacity: 0.12,
  }));

  return (
    <View style={styles.galleryWrap}>
      {/* Pulsing glow rings */}
      <Animated.View style={[styles.glowRingOuter, ring1Style]} />
      <Animated.View style={[styles.glowRingInner, ring2Style]} />

      {/* Main photo */}
      <Pressable onPress={() => setActiveIdx((i) => (i + 1) % profileImages.length)}>
        <View style={styles.mainPhotoFrame}>
          <Image
            source={profileImages[activeIdx]}
            style={styles.mainPhoto}
            contentFit="cover"
            transition={500}
          />
          {/* Status badge */}
          <View style={styles.photoBadge}>
            <View style={styles.photoBadgeDot} />
            <Text style={styles.photoBadgeText}>Available</Text>
          </View>
        </View>
      </Pressable>

      {/* Dot indicators */}
      <View style={styles.dotsRow}>
        {profileImages.map((_, i) => (
          <Pressable key={i} onPress={() => setActiveIdx(i)}>
            <View style={[styles.dotIndicator, activeIdx === i && styles.dotIndicatorActive]} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, delay }: { label: string; value: string; delay: number }) {
  return (
    <Animated.View entering={FadeInUp.delay(delay).springify()} style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Animated.View>
  );
}

// ── Social icon button ────────────────────────────────────────────────────────
function SocialBtn({ item }: { item: typeof socialLinks[0] }) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.socialBtn,
        { borderColor: item.color + '50', backgroundColor: item.bgColor },
        pressed && { opacity: 0.7 },
      ]}
      onPress={() => Linking.openURL(item.url).catch(() => {})}>
      <IconSymbol name={item.icon as any} size={20} color={item.color} />
    </Pressable>
  );
}

// ── Screen ────────────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const router = useRouter();
  const featured = projectsData.filter((p) => p.featured).slice(0, 2);

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>

        {/* Available badge */}
        <Animated.View entering={FadeIn.delay(80)} style={styles.badge}>
          <View style={styles.badgeDot} />
          <Text style={styles.badgeText}>Open to Project</Text>
        </Animated.View>

        {/* Profile gallery */}
        <Animated.View entering={FadeInDown.delay(180).springify()}>
          <ProfileGallery />
        </Animated.View>

        {/* Greeting + name */}
        <Animated.View entering={FadeInUp.delay(300)} style={styles.heroWrap}>
          <Text style={styles.greeting}>{profileData.greeting}</Text>
          <Text style={styles.heroName}>{profileData.name}</Text>
          <Text style={styles.heroTitle}>{profileData.title}</Text>
          <Text style={styles.heroSubtitle}>{profileData.subtitle}</Text>
        </Animated.View>

        {/* Bio */}
        <Animated.View entering={FadeInUp.delay(380)} style={styles.bioWrap}>
          <Text style={styles.bio}>{profileData.bio}</Text>
        </Animated.View>

        {/* Social icons */}
        <Animated.View entering={FadeInUp.delay(460)} style={styles.socialRow}>
          {socialLinks.map((s) => (
            <SocialBtn key={s.id} item={s} />
          ))}
        </Animated.View>

        {/* CTA buttons */}
        <Animated.View entering={FadeInUp.delay(540)} style={styles.ctaRow}>
          <Pressable
            style={({ pressed }) => [styles.btnPrimary, pressed && { opacity: 0.82 }]}
            onPress={() => router.push('/(tabs)/explore')}>
            <Text style={styles.btnPrimaryText}>About Me</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.btnSecondary, pressed && { opacity: 0.72 }]}
            onPress={() => router.push('/(tabs)/contact')}>
            <Text style={styles.btnSecondaryText}>Get In Touch</Text>
          </Pressable>
        </Animated.View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {statsData.map((s, i) => (
            <StatCard key={s.label} label={s.label} value={s.value} delay={620 + i * 80} />
          ))}
        </View>

        {/* Divider */}
        <Animated.View entering={FadeIn.delay(900)} style={styles.divider} />

        {/* Featured projects */}
        <Animated.View entering={FadeInUp.delay(1000)} style={styles.sectionWrap}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Projects</Text>
            <Pressable onPress={() => router.push('/(tabs)/projects')}>
              <Text style={styles.sectionLink}>See all →</Text>
            </Pressable>
          </View>

          {featured.map((project, i) => {
            const imgs = projectImages[project.id];
            return (
              <Animated.View
                key={project.id}
                entering={FadeInDown.delay(1080 + i * 120).springify()}
                style={[styles.featCard, { borderLeftColor: project.accentColor }]}>

                {imgs && imgs[0] && (
                  <Image source={imgs[0]} style={styles.featCover} contentFit="cover" />
                )}

                <View style={styles.featBody}>
                  <View style={styles.featRow}>
                    <View style={[styles.featDot, { backgroundColor: project.accentColor }]} />
                    <Text style={styles.featCategory}>{project.category}</Text>
                  </View>
                  <Text style={styles.featTitle}>{project.title}</Text>
                  <Text style={styles.featDesc} numberOfLines={2}>{project.description}</Text>
                  <View style={styles.techRow}>
                    {project.tech.slice(0, 3).map((t) => (
                      <View key={t} style={[styles.techTag, { borderColor: project.accentColor + '45' }]}>
                        <Text style={[styles.techText, { color: project.accentColor }]}>{t}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </Animated.View>
            );
          })}
        </Animated.View>

        {/* Location */}
        <Animated.View entering={FadeIn.delay(1350)} style={styles.locationRow}>
          <IconSymbol name="location.fill" size={12} color={Colors.textMuted} />
          <Text style={styles.locationText}>{profileData.location}</Text>
        </Animated.View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            © {new Date().getFullYear()} {profileData.name.split(' ').slice(0, 3).join(' ')}. All rights reserved.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: Spacing.md,
    paddingTop: 72,
    alignItems: 'center',
  },

  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16,185,129,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.28)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radius.full,
    marginBottom: Spacing.lg,
  },
  badgeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.success,
    marginRight: 7,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.success,
    letterSpacing: 0.3,
  },

  // ── Gallery ──────────────────────────────────────────────
  galleryWrap: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
    paddingVertical: 16,
  },
  glowRingOuter: {
    position: 'absolute',
    width: 232,
    height: 280,
    borderRadius: 26,
    backgroundColor: Colors.primary,
    top: 6,
    zIndex: 0,
  },
  glowRingInner: {
    position: 'absolute',
    width: 216,
    height: 264,
    borderRadius: 24,
    backgroundColor: Colors.primaryLight,
    top: 10,
    zIndex: 0,
  },
  mainPhotoFrame: {
    width: 200,
    height: 248,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 2.5,
    borderColor: Colors.primary,
    zIndex: 10,
  },
  mainPhoto: { width: '100%', height: '100%' },
  photoBadge: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.72)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  photoBadgeDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.success },
  photoBadgeText: { fontSize: 11, color: '#fff', fontWeight: '600', letterSpacing: 0.3 },
  dotsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 14,
    alignItems: 'center',
    zIndex: 10,
  },
  dotIndicator: {
    height: 6,
    width: 6,
    borderRadius: 3,
    backgroundColor: Colors.cardBorder,
  },
  dotIndicatorActive: {
    width: 22,
    backgroundColor: Colors.primary,
  },

  heroWrap: { alignItems: 'center', marginBottom: Spacing.md },
  greeting: { fontSize: 14, color: Colors.textMuted, marginBottom: 4 },
  heroName: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    textAlign: 'center',
    marginBottom: 5,
  },
  heroTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primaryLight,
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 13,
    color: Colors.textMuted,
    letterSpacing: 0.3,
  },

  bioWrap: { marginBottom: Spacing.lg, paddingHorizontal: 4 },
  bio: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },

  socialRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: Spacing.lg,
  },
  socialBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  ctaRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: Spacing.xl,
  },
  btnPrimary: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: Radius.lg,
  },
  btnPrimaryText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  btnSecondary: {
    borderWidth: 1.5,
    borderColor: Colors.cardBorder,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: Radius.lg,
  },
  btnSecondaryText: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },

  statsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: Radius.lg,
    paddingVertical: 14,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.primaryLight,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },

  divider: {
    width: '100%',
    height: 1,
    backgroundColor: Colors.cardBorder,
    marginBottom: Spacing.xl,
  },

  sectionWrap: { width: '100%' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  sectionLink: { fontSize: 13, fontWeight: '600', color: Colors.primaryLight },

  featCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderLeftWidth: 3,
    borderRadius: Radius.lg,
    marginBottom: 10,
    overflow: 'hidden',
  },
  featCover: { width: '100%', height: 160 },
  featBody: { padding: Spacing.md },
  featRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  featDot: { width: 7, height: 7, borderRadius: 4, marginRight: 7 },
  featCategory: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.9,
  },
  featTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
    lineHeight: 22,
  },
  featDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
    marginBottom: 10,
  },
  techRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  techTag: {
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surface,
  },
  techText: { fontSize: 11, fontWeight: '500' },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: Spacing.md,
  },
  locationText: { fontSize: 12, color: Colors.textMuted },

  footer: { paddingTop: Spacing.xl, paddingBottom: 8 },
  footerText: { fontSize: 11, color: Colors.textDim, textAlign: 'center' },
});
