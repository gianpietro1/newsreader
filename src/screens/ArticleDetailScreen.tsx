import React, { useLayoutEffect, useMemo } from 'react';
import {
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { RouteProp } from '@react-navigation/native';
import type { Article } from '../types/news';
import type { Colors } from '../theme/colors';
import { useSettings } from '../hooks/useSettings';

// Minimal structural type — works when mounted in HomeStack or SearchStack
// since both define ArticleDetail: { article: Article }.
type Props = {
  route: RouteProp<{ ArticleDetail: { article: Article } }, 'ArticleDetail'>;
  navigation: { setOptions: (options: { title?: string }) => void };
};

function formatDate(isoString: string): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(isoString));
}

export default function ArticleDetailScreen({ route, navigation }: Props) {
  const { colors } = useSettings();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const { article } = route.params;

  useLayoutEffect(() => {
    navigation.setOptions({ title: article.source.name });
  }, [navigation, article.source.name]);

  // Strip NewsAPI's "[+N chars]" truncation suffix
  const body = article.content?.replace(/\s*\[.*?\]\s*$/, '').trim() ?? null;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero image / placeholder */}
      {article.urlToImage ? (
        <Image
          source={{ uri: article.urlToImage }}
          style={styles.heroImage}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.heroPlaceholder}>
          <Text style={styles.heroPlaceholderText}>{article.source.name}</Text>
        </View>
      )}

      <View style={styles.content}>
        <Text style={styles.sourceLabel}>{article.source.name}</Text>
        <Text style={styles.title}>{article.title}</Text>

        <View style={styles.metaRow}>
          {article.author && (
            <>
              <Text style={styles.author} numberOfLines={1}>
                {article.author}
              </Text>
              <Text style={styles.metaSeparator}> · </Text>
            </>
          )}
          <Text style={styles.date}>{formatDate(article.publishedAt)}</Text>
        </View>

        <View style={styles.divider} />

        {article.description && (
          <Text style={styles.description}>{article.description}</Text>
        )}

        {body && <Text style={styles.body}>{body}</Text>}

        <TouchableOpacity
          style={styles.readMoreButton}
          onPress={() => Linking.openURL(article.url)}
          activeOpacity={0.8}
        >
          <Text style={styles.readMoreLabel}>Read Full Article</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const HERO_HEIGHT = 260;

function makeStyles(colors: Colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.surface,
    },
    scrollContent: {
      paddingBottom: 48,
    },

    // ── Hero ────────────────────────────────────────────────────────────────
    heroImage: {
      width: '100%',
      height: HERO_HEIGHT,
      backgroundColor: colors.imagePlaceholder,
    },
    heroPlaceholder: {
      width: '100%',
      height: HERO_HEIGHT,
      backgroundColor: colors.imagePlaceholder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroPlaceholderText: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.textFaint,
      letterSpacing: 1,
      textTransform: 'uppercase',
    },

    // ── Content ─────────────────────────────────────────────────────────────
    content: {
      paddingHorizontal: 20,
      paddingTop: 22,
      gap: 12,
    },
    sourceLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.accent,
      letterSpacing: 0.8,
      textTransform: 'uppercase',
    },
    title: {
      fontSize: 24,
      fontWeight: '800',
      color: colors.text,
      lineHeight: 32,
      letterSpacing: 0.1,
    },

    // ── Meta ────────────────────────────────────────────────────────────────
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
    },
    author: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textSecondary,
      flexShrink: 1,
    },
    metaSeparator: {
      fontSize: 14,
      color: colors.textFaint,
    },
    date: {
      fontSize: 14,
      color: colors.textMuted,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginVertical: 4,
    },

    // ── Article text ────────────────────────────────────────────────────────
    description: {
      fontSize: 17,
      fontWeight: '500',
      color: colors.textSecondary,
      lineHeight: 26,
    },
    body: {
      fontSize: 16,
      color: colors.textMuted,
      lineHeight: 26,
    },

    // ── CTA ─────────────────────────────────────────────────────────────────
    readMoreButton: {
      marginTop: 8,
      backgroundColor: colors.accent,
      paddingVertical: 15,
      borderRadius: 10,
      alignItems: 'center',
    },
    readMoreLabel: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.accentText,
      letterSpacing: 0.3,
    },
  });
}
