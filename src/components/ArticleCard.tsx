import React, { useMemo } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { Article } from '../types/news';
import type { Colors } from '../theme/colors';
import { useSettings } from '../hooks/useSettings';

type Props = {
  article: Article;
  onPress: () => void;
};

function timeAgo(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay >= 1) return `${diffDay}d ago`;
  if (diffHr >= 1) return `${diffHr}h ago`;
  if (diffMin >= 1) return `${diffMin}m ago`;
  return 'just now';
}

export function ArticleCard({ article, onPress }: Props) {
  const { colors } = useSettings();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {article.urlToImage ? (
        <Image
          source={{ uri: article.urlToImage }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.placeholderText}>{article.source.name}</Text>
        </View>
      )}

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={3}>
          {article.title}
        </Text>
        <View style={styles.meta}>
          <Text style={styles.source} numberOfLines={1}>
            {article.source.name}
          </Text>
          <Text style={styles.dot}> · </Text>
          <Text style={styles.time}>{timeAgo(article.publishedAt)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const CARD_RADIUS = 12;
const IMAGE_HEIGHT = 196;

function makeStyles(colors: Colors) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: CARD_RADIUS,
      marginHorizontal: 16,
      marginVertical: 7,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3,
    },
    image: {
      width: '100%',
      height: IMAGE_HEIGHT,
      borderTopLeftRadius: CARD_RADIUS,
      borderTopRightRadius: CARD_RADIUS,
      backgroundColor: colors.imagePlaceholder,
    },
    imagePlaceholder: {
      width: '100%',
      height: IMAGE_HEIGHT,
      borderTopLeftRadius: CARD_RADIUS,
      borderTopRightRadius: CARD_RADIUS,
      backgroundColor: colors.imagePlaceholder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    placeholderText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textFaint,
      letterSpacing: 0.3,
      textTransform: 'uppercase',
    },
    body: {
      padding: 14,
      gap: 8,
    },
    title: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      lineHeight: 22,
      letterSpacing: 0.1,
    },
    meta: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    source: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.accent,
      flexShrink: 1,
    },
    dot: {
      fontSize: 13,
      color: colors.textFaint,
    },
    time: {
      fontSize: 13,
      color: colors.textFaint,
    },
  });
}
