import { Image } from 'expo-image';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated as RNAnimated,
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, { FadeInDown, FadeInLeft, FadeInRight } from 'react-native-reanimated';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Text } from '@/components/ui/text';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { expImages, profileImages } from '@/data/images';
import {
  educationData,
  experienceData,
  profileData,
  skillsData,
} from '@/data/portfolio-data';

const { width, height } = Dimensions.get('window');

// ── Section header ─────────────────────────────────────────────────────────────
function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.sectionHeaderWrap}>
      <View style={styles.sectionBar} />
      <View>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

// ── Animated skill bar ─────────────────────────────────────────────────────────
function SkillBar({ name, level, color, delay }: { name: string; level: number; color: string; delay: number }) {
  const widthAnim = useRef(new RNAnimated.Value(0)).current;
  useEffect(() => {
    const t = setTimeout(() => {
      RNAnimated.timing(widthAnim, { toValue: level, duration: 900, useNativeDriver: false }).start();
    }, delay);
    return () => clearTimeout(t);
  }, [delay, level, widthAnim]);

  const barWidth = widthAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });

  return (
    <View style={styles.skillItem}>
      <View style={styles.skillLabelRow}>
        <Text style={styles.skillName}>{name}</Text>
        <Text style={[styles.skillLevel, { color }]}>{level}%</Text>
      </View>
      <View style={styles.skillTrack}>
        <RNAnimated.View style={[styles.skillFill, { width: barWidth, backgroundColor: color }]} />
      </View>
    </View>
  );
}

// ── Lightbox modal ─────────────────────────────────────────────────────────────
function Lightbox({ images, visible, initialIdx, onClose }: {
  images: any[]; visible: boolean; initialIdx: number; onClose: () => void;
}) {
  const [idx, setIdx] = useState(initialIdx);
  useEffect(() => { if (visible) setIdx(initialIdx); }, [visible, initialIdx]);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.lightboxOverlay} onPress={onClose}>
        <Image source={images[idx]} style={styles.lightboxImage} contentFit="contain" />
        {images.length > 1 && (
          <View style={styles.lightboxNav}>
            <Pressable
              style={[styles.lightboxArrow, idx === 0 && { opacity: 0.3 }]}
              onPress={(e) => { e.stopPropagation(); setIdx((i) => Math.max(0, i - 1)); }}>
              <Text style={styles.lightboxArrowText}>‹</Text>
            </Pressable>
            <Text style={styles.lightboxCounter}>{idx + 1} / {images.length}</Text>
            <Pressable
              style={[styles.lightboxArrow, idx === images.length - 1 && { opacity: 0.3 }]}
              onPress={(e) => { e.stopPropagation(); setIdx((i) => Math.min(images.length - 1, i + 1)); }}>
              <Text style={styles.lightboxArrowText}>›</Text>
            </Pressable>
          </View>
        )}
        <Pressable style={styles.lightboxClose} onPress={onClose}>
          <IconSymbol name="xmark" size={16} color={Colors.textPrimary} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ── Profile hero card ──────────────────────────────────────────────────────────
function ProfileHeroCard() {
  return (
    <Animated.View entering={FadeInDown.delay(80).springify()} style={styles.heroSection}>
      {/* Circular photo with animated ring */}
      <View style={styles.heroPhotoWrap}>
        <View style={styles.heroPhotoRingOuter} />
        <View style={styles.heroPhotoRingInner} />
        <View style={styles.heroPhotoFrame}>
          <Image source={profileImages[0]} style={styles.heroPhoto} contentFit="cover" />
        </View>
        {/* Online indicator */}
        <View style={styles.heroOnlineDot} />
      </View>

      {/* Name & title */}
      <Text style={styles.heroName}>{profileData.name}</Text>
      <Text style={styles.heroTitle}>{profileData.title}</Text>

      {/* Location badge */}
      <View style={styles.heroLocBadge}>
        <IconSymbol name="location.fill" size={11} color={Colors.primaryLight} />
        <Text style={styles.heroLocText}>{profileData.location}</Text>
      </View>

      {/* Bio */}
      <Text style={styles.heroBio}>{profileData.bio}</Text>

      {/* Motto blockquote */}
      <View style={styles.heroMotto}>
        <View style={styles.heroMottoBar} />
        <Text style={styles.heroMottoText}>"{profileData.motto}"</Text>
      </View>
    </Animated.View>
  );
}

// ── Experience card ────────────────────────────────────────────────────────────
function ExpCard({
  id, role, company, location, period, description, color, type, delay, isLast,
}: {
  id: string; role: string; company: string; location: string; period: string;
  description: string; color: string; type: string; delay: number; isLast: boolean;
}) {
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerIdx, setViewerIdx] = useState(0);
  const imgs = expImages[id] ?? [];

  return (
    <>
      <Animated.View entering={FadeInLeft.delay(delay).springify()} style={styles.expRow}>
        {/* Timeline */}
        <View style={styles.expTimeline}>
          <View style={[styles.expDotRing, { borderColor: color }]}>
            <View style={[styles.expDotFill, { backgroundColor: color }]} />
          </View>
          {!isLast && <View style={styles.expLine} />}
        </View>

        {/* Card */}
        <View style={[styles.expCard, { borderTopColor: color }]}>
          {/* Cover image */}
          {imgs[0] && (
            <Pressable onPress={() => { setViewerIdx(0); setViewerVisible(true); }}>
              <Image source={imgs[0]} style={styles.expCover} contentFit="cover" />
              {imgs.length > 1 && (
                <View style={styles.expCoverBadge}>
                  <Text style={styles.expCoverBadgeText}>{imgs.length} photos</Text>
                </View>
              )}
            </Pressable>
          )}

          <View style={styles.expCardBody}>
            <View style={styles.expTopRow}>
              <View style={[styles.expTypeBadge, { borderColor: color + '55', backgroundColor: color + '18' }]}>
                <Text style={[styles.expTypeText, { color }]}>
                  {type === 'work' ? '💼 Work' : '🏛 Org'}
                </Text>
              </View>
              <Text style={styles.expPeriod}>{period}</Text>
            </View>
            <Text style={styles.expRole}>{role}</Text>
            <Text style={styles.expCompany}>{company}</Text>
            <Text style={styles.expLocation}>{location}</Text>
            <Text style={styles.expDesc}>{description}</Text>

            {/* Thumbnail strip for extra photos */}
            {imgs.length > 1 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.photoStrip}
                contentContainerStyle={styles.photoStripContent}>
                {imgs.map((img, i) => (
                  <Pressable key={i} onPress={() => { setViewerIdx(i); setViewerVisible(true); }}>
                    <View style={[styles.expPhotoThumb, i === 0 && { borderColor: color, borderWidth: 2 }]}>
                      <Image source={img} style={styles.expPhotoImg} contentFit="cover" />
                    </View>
                  </Pressable>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Animated.View>

      {imgs.length > 0 && (
        <Lightbox
          images={imgs}
          visible={viewerVisible}
          initialIdx={viewerIdx}
          onClose={() => setViewerVisible(false)}
        />
      )}
    </>
  );
}

// ── Screen ─────────────────────────────────────────────────────────────────────
export default function AboutScreen() {
  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        <ProfileHeroCard />

        {/* Education */}
        <Animated.View entering={FadeInRight.delay(200).springify()} style={styles.section}>
          <SectionHeader title="Education" subtitle="Academic background" />
          <View style={styles.eduCard}>
            <View style={styles.eduHeader}>
              <View style={styles.eduIconWrap}>
                <Text style={styles.eduIconText}>🎓</Text>
              </View>
              <View style={styles.eduInfo}>
                <Text style={styles.eduUni}>{educationData.university}</Text>
                <Text style={styles.eduDegree}>{educationData.degree}</Text>
              </View>
            </View>
            <View style={styles.eduMeta}>
              <View style={styles.eduMetaItem}>
                <Text style={styles.eduMetaLabel}>Period</Text>
                <Text style={styles.eduMetaValue}>{educationData.period}</Text>
              </View>
              <View style={styles.eduMetaItem}>
                <Text style={styles.eduMetaLabel}>GPA</Text>
                <Text style={[styles.eduMetaValue, { color: Colors.primaryLight }]}>
                  {educationData.gpa}
                </Text>
              </View>
            </View>
            <View style={styles.eduTagsRow}>
              {educationData.highlights.map((h) => (
                <View key={h} style={styles.eduTag}>
                  <Text style={styles.eduTagText}>{h}</Text>
                </View>
              ))}
            </View>
          </View>
        </Animated.View>

        {/* Skills */}
        <Animated.View entering={FadeInLeft.delay(300).springify()} style={styles.section}>
          <SectionHeader title="Skills" subtitle="Technologies I work with" />
          {skillsData.map((cat, ci) => (
            <View key={cat.category} style={styles.skillCat}>
              <View style={styles.skillCatHeader}>
                <View style={[styles.skillCatDot, { backgroundColor: cat.color }]} />
                <Text style={[styles.skillCatName, { color: cat.color }]}>{cat.category}</Text>
              </View>
              {cat.skills.map((sk, si) => (
                <SkillBar
                  key={sk.name}
                  name={sk.name}
                  level={sk.level}
                  color={cat.color}
                  delay={350 + ci * 160 + si * 80}
                />
              ))}
            </View>
          ))}
        </Animated.View>

        {/* Experience */}
        <Animated.View entering={FadeInRight.delay(400).springify()} style={styles.section}>
          <SectionHeader title="My Journey" subtitle="Work & organizational experience" />
          <View style={styles.timeline}>
            {experienceData.map((exp, i) => (
              <ExpCard
                key={exp.id}
                {...exp}
                delay={500 + i * 120}
                isLast={i === experienceData.length - 1}
              />
            ))}
          </View>
        </Animated.View>

        {/* Interests */}
        <Animated.View entering={FadeInLeft.delay(600).springify()} style={styles.section}>
          <SectionHeader title="Interests" subtitle="Beyond the lab" />
          <View style={styles.tagsWrap}>
            {['Robotics', 'Web Development', 'Gaming', 'Photography', 'Music', 'Coffee', 'IoT Research', 'Open Source'].map((tag) => (
              <View key={tag} style={styles.interestTag}>
                <Text style={styles.interestText}>{tag}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  content: { paddingTop: 68, paddingHorizontal: Spacing.md },

  // ── Profile hero ────────────────────────────────────────
  heroSection: {
    alignItems: 'center',
    paddingBottom: Spacing.xl,
    marginBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.cardBorder,
  },
  heroPhotoWrap: {
    position: 'relative',
    width: 152,
    height: 152,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  heroPhotoRingOuter: {
    position: 'absolute',
    width: 152,
    height: 152,
    borderRadius: 76,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    opacity: 0.4,
  },
  heroPhotoRingInner: {
    position: 'absolute',
    width: 142,
    height: 142,
    borderRadius: 71,
    borderWidth: 1,
    borderColor: Colors.primaryLight,
    opacity: 0.6,
  },
  heroPhotoFrame: {
    width: 134,
    height: 134,
    borderRadius: 67,
    overflow: 'hidden',
    borderWidth: 2.5,
    borderColor: Colors.primary,
  },
  heroPhoto: { width: '100%', height: '100%' },
  heroOnlineDot: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.success,
    borderWidth: 2.5,
    borderColor: Colors.background,
  },
  heroName: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    textAlign: 'center',
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primaryLight,
    marginBottom: 12,
  },
  heroLocBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 16,
  },
  heroLocText: { fontSize: 12, color: Colors.textSecondary },
  heroBio: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 14,
  },
  heroMotto: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    width: '100%',
  },
  heroMottoBar: {
    width: 3,
    alignSelf: 'stretch',
    backgroundColor: Colors.primary,
    borderRadius: 2,
    minHeight: 16,
  },
  heroMottoText: {
    fontSize: 13,
    fontStyle: 'italic',
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 19,
  },

  section: { marginBottom: Spacing.xl },
  sectionHeaderWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: Spacing.lg,
  },
  sectionBar: { width: 4, height: 28, borderRadius: 2, backgroundColor: Colors.primary },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  sectionSubtitle: { fontSize: 12, color: Colors.textMuted, marginTop: 1 },

  // Education
  eduCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  eduHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: Spacing.md,
  },
  eduIconWrap: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eduIconText: { fontSize: 22 },
  eduInfo: { flex: 1 },
  eduUni: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    lineHeight: 20,
    marginBottom: 2,
  },
  eduDegree: { fontSize: 13, color: Colors.textSecondary },
  eduMeta: {
    flexDirection: 'row',
    gap: 16,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
    marginBottom: Spacing.md,
  },
  eduMetaItem: {},
  eduMetaLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  eduMetaValue: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  eduTagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  eduTag: {
    backgroundColor: 'rgba(37,99,235,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(37,99,235,0.3)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  eduTagText: { fontSize: 12, fontWeight: '500', color: Colors.primaryLight },

  // Skills
  skillCat: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: 10,
  },
  skillCatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: Spacing.md,
  },
  skillCatDot: { width: 10, height: 10, borderRadius: 5 },
  skillCatName: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.7 },
  skillItem: { marginBottom: 12 },
  skillLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  skillName: { fontSize: 13, fontWeight: '500', color: Colors.textSecondary },
  skillLevel: { fontSize: 12, fontWeight: '700' },
  skillTrack: { height: 6, backgroundColor: Colors.surface, borderRadius: 3, overflow: 'hidden' },
  skillFill: { height: '100%', borderRadius: 3 },

  // Experience timeline
  timeline: {},
  expRow: { flexDirection: 'row', marginBottom: 16 },
  expTimeline: { alignItems: 'center', width: 24, marginRight: 12 },
  expDotRing: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    backgroundColor: Colors.background,
  },
  expDotFill: { width: 7, height: 7, borderRadius: 4 },
  expLine: {
    flex: 1,
    width: 2,
    backgroundColor: Colors.cardBorder,
    marginTop: 4,
    marginBottom: -16,
  },
  expCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderTopWidth: 3,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  expCover: { width: '100%', height: 96 },
  expCoverBadge: {
    position: 'absolute',
    bottom: 6,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  expCoverBadgeText: { fontSize: 10, color: '#fff', fontWeight: '600' },
  expCardBody: { padding: Spacing.md },
  expTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  expTypeBadge: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  expTypeText: { fontSize: 11, fontWeight: '700' },
  expPeriod: { fontSize: 11, color: Colors.textMuted },
  expRole: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 2,
    lineHeight: 20,
  },
  expCompany: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  expLocation: { fontSize: 11, color: Colors.textMuted, marginBottom: 6 },
  expDesc: { fontSize: 12, color: Colors.textMuted, lineHeight: 18 },

  // Photo strip
  photoStrip: { marginTop: Spacing.sm, marginHorizontal: -Spacing.md },
  photoStripContent: { paddingHorizontal: Spacing.md, paddingBottom: 4, gap: 6 },
  expPhotoThumb: {
    width: 72,
    height: 54,
    borderRadius: Radius.sm,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  expPhotoImg: { width: '100%', height: '100%' },

  // Lightbox
  lightboxOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.93)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lightboxImage: { width: width - 32, height: height * 0.6 },
  lightboxNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    marginTop: 20,
  },
  lightboxArrow: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lightboxArrowText: { fontSize: 26, color: Colors.textPrimary, lineHeight: 30 },
  lightboxCounter: { fontSize: 14, color: Colors.textSecondary, fontWeight: '600' },
  lightboxClose: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Interests
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  interestTag: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.full,
  },
  interestText: { fontSize: 13, fontWeight: '500', color: Colors.textSecondary },
});
