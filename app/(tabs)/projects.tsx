import { Image } from 'expo-image';
import React, { useState } from 'react';
import {
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Text } from '@/components/ui/text';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { projectImages } from '@/data/images';
import { projectsData } from '@/data/portfolio-data';

const { width, height } = Dimensions.get('window');
const CARD_W = width - Spacing.md * 2;
const CATEGORIES = ['All', 'Work', 'Academic', 'Event'];

// ── Image viewer modal ────────────────────────────────────────────────────────
function ImageViewer({
  images, visible, initialIdx, onClose,
}: {
  images: any[]; visible: boolean; initialIdx: number; onClose: () => void;
}) {
  const [idx, setIdx] = useState(initialIdx);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <View style={styles.modalContent}>
          <Image source={images[idx]} style={styles.modalImage} contentFit="contain" />
          {/* Arrows */}
          {images.length > 1 && (
            <View style={styles.modalNav}>
              <Pressable
                style={[styles.modalArrow, idx === 0 && { opacity: 0.3 }]}
                onPress={(e) => { e.stopPropagation(); setIdx((i) => Math.max(0, i - 1)); }}>
                <Text style={styles.modalArrowText}>‹</Text>
              </Pressable>
              <Text style={styles.modalCounter}>{idx + 1} / {images.length}</Text>
              <Pressable
                style={[styles.modalArrow, idx === images.length - 1 && { opacity: 0.3 }]}
                onPress={(e) => { e.stopPropagation(); setIdx((i) => Math.min(images.length - 1, i + 1)); }}>
                <Text style={styles.modalArrowText}>›</Text>
              </Pressable>
            </View>
          )}
          <Pressable style={styles.modalClose} onPress={onClose}>
            <IconSymbol name="xmark" size={18} color={Colors.textPrimary} />
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

// ── Project card ──────────────────────────────────────────────────────────────
function ProjectCard({ item, index }: { item: typeof projectsData[0]; index: number }) {
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerIdx, setViewerIdx] = useState(0);
  const imgs = projectImages[item.id] ?? [];

  function openImage(i: number) {
    setViewerIdx(i);
    setViewerVisible(true);
  }

  return (
    <>
      <Animated.View entering={FadeInDown.delay(index * 70).springify()}>
        <View style={styles.card}>
          {/* Cover image */}
          {imgs[0] && (
            <Pressable onPress={() => openImage(0)}>
              <View style={styles.coverWrap}>
                <Image source={imgs[0]} style={styles.cover} contentFit="cover" />
                {imgs.length > 1 && (
                  <View style={styles.coverBadge}>
                    <IconSymbol name="star.fill" size={10} color="#fff" />
                    <Text style={styles.coverBadgeText}>{imgs.length} photos</Text>
                  </View>
                )}
              </View>
            </Pressable>
          )}

          {/* Thumbnail strip */}
          {imgs.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbStrip}>
              {imgs.map((img, i) => (
                <Pressable key={i} onPress={() => openImage(i)}>
                  <View style={[styles.thumb, i === 0 && styles.thumbFirst]}>
                    <Image source={img} style={styles.thumbImg} contentFit="cover" />
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          )}

          <View style={styles.cardBody}>
            {/* Header */}
            <View style={styles.cardHeaderRow}>
              <View style={styles.catWrap}>
                <View style={[styles.catDot, { backgroundColor: item.accentColor }]} />
                <Text style={styles.catText}>{item.category}</Text>
              </View>
              {item.featured && (
                <View style={styles.featBadge}>
                  <IconSymbol name="star.fill" size={10} color={Colors.gold} />
                  <Text style={styles.featText}>Featured</Text>
                </View>
              )}
            </View>

            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardDesc}>{item.description}</Text>

            {/* Tech */}
            <View style={styles.techRow}>
              {item.tech.map((t) => (
                <View key={t} style={[styles.techTag, { borderColor: item.accentColor + '40' }]}>
                  <Text style={[styles.techText, { color: item.accentColor }]}>{t}</Text>
                </View>
              ))}
            </View>

            {/* Links */}
            {(item.github || item.live) && (
              <View style={styles.linksRow}>
                {item.github ? (
                  <View style={styles.linkBtn}>
                    <IconSymbol name="chevron.left.forwardslash.chevron.right" size={13} color={Colors.textSecondary} />
                    <Text style={styles.linkText}>GitHub</Text>
                  </View>
                ) : null}
                {item.live ? (
                  <View style={[styles.linkBtn, { borderColor: item.accentColor + '55' }]}>
                    <IconSymbol name="arrow.up.right" size={13} color={item.accentColor} />
                    <Text style={[styles.linkText, { color: item.accentColor }]}>Live</Text>
                  </View>
                ) : null}
              </View>
            )}
          </View>
        </View>
      </Animated.View>

      {imgs.length > 0 && (
        <ImageViewer
          images={imgs}
          visible={viewerVisible}
          initialIdx={viewerIdx}
          onClose={() => setViewerVisible(false)}
        />
      )}
    </>
  );
}

// ── Screen ────────────────────────────────────────────────────────────────────
export default function ProjectsScreen() {
  const [active, setActive] = useState('All');
  const filtered = active === 'All' ? projectsData : projectsData.filter((p) => p.category === active);

  const counts = CATEGORIES.reduce<Record<string, number>>((acc, cat) => {
    acc[cat] = cat === 'All' ? projectsData.length : projectsData.filter((p) => p.category === cat).length;
    return acc;
  }, {});

  return (
    <View style={styles.root}>
      <Animated.View entering={FadeInDown.delay(80).springify()} style={styles.header}>
        <Text style={styles.headerTitle}>Projects</Text>
        <Text style={styles.headerSubtitle}>{"Things I've built & contributed to"}</Text>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(160)} style={styles.filterRow}>
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat}
            onPress={() => setActive(cat)}
            style={[styles.filterBtn, active === cat && styles.filterBtnActive]}>
            <Text style={[styles.filterText, active === cat && styles.filterTextActive]}>{cat}</Text>
            <View style={[styles.filterBadge, active === cat && styles.filterBadgeActive]}>
              <Text style={[styles.filterBadgeText, active === cat && styles.filterBadgeTextActive]}>
                {counts[cat]}
              </Text>
            </View>
          </Pressable>
        ))}
      </Animated.View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => <ProjectCard item={item} index={index} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },

  header: {
    paddingTop: 68,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.4,
  },
  headerSubtitle: { fontSize: 13, color: Colors.textMuted, marginTop: 3 },

  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: 8,
    flexWrap: 'wrap',
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  filterBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontSize: 13, fontWeight: '600', color: Colors.textMuted },
  filterTextActive: { color: '#fff' },
  filterBadge: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: Radius.full,
    minWidth: 18,
    alignItems: 'center',
  },
  filterBadgeActive: { backgroundColor: 'rgba(255,255,255,0.25)' },
  filterBadgeText: { fontSize: 10, fontWeight: '700', color: Colors.textMuted },
  filterBadgeTextActive: { color: '#fff' },

  listContent: {
    paddingHorizontal: Spacing.md,
    paddingTop: 4,
    paddingBottom: 32,
  },

  card: {
    width: CARD_W,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: Radius.xl,
    overflow: 'hidden',
  },

  coverWrap: { position: 'relative' },
  cover: { width: '100%', height: 190 },
  coverBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  coverBadgeText: { fontSize: 11, color: '#fff', fontWeight: '600' },

  thumbStrip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    gap: 6,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: Radius.sm,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  thumbFirst: { borderColor: Colors.primary, borderWidth: 2 },
  thumbImg: { width: '100%', height: '100%' },

  cardBody: { padding: Spacing.md },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  catWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  catDot: { width: 8, height: 8, borderRadius: 4 },
  catText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.9,
  },
  featBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(245,158,11,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(245,158,11,0.28)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  featText: { fontSize: 10, fontWeight: '700', color: Colors.gold },

  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 5,
    lineHeight: 23,
  },
  cardDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
    marginBottom: Spacing.md,
  },

  techRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: Spacing.md,
  },
  techTag: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surface,
  },
  techText: { fontSize: 11, fontWeight: '500' },

  linksRow: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
  },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.md,
  },
  linkText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },

  // ── Modal image viewer ────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: width,
    height: height * 0.75,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalImage: {
    width: width - 32,
    height: height * 0.65,
  },
  modalNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    marginTop: 16,
  },
  modalArrow: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalArrowText: {
    fontSize: 26,
    color: Colors.textPrimary,
    lineHeight: 30,
  },
  modalCounter: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  modalClose: {
    position: 'absolute',
    top: 0,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
