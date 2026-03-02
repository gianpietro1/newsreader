import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { SearchStackParamList } from '../types/navigation';
import type { Article } from '../types/news';
import type { Colors } from '../theme/colors';
import { fetchEverything } from '../services/newsApi';
import { ArticleCard } from '../components/ArticleCard';
import { useSettings } from '../hooks/useSettings';

type Props = NativeStackScreenProps<SearchStackParamList, 'SearchScreen'>;

type ScreenState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; articles: Article[]; submittedQuery: string };

// ---------------------------------------------------------------------------
// Search icon — drawn with Views; no icon library required
// ---------------------------------------------------------------------------

function SearchIcon({ tintColor }: { tintColor: string }) {
  return (
    <View style={iconStyles.root}>
      <View style={[iconStyles.lens, { borderColor: tintColor }]} />
      <View style={[iconStyles.handle, { backgroundColor: tintColor }]} />
    </View>
  );
}

const iconStyles = StyleSheet.create({
  root: { width: 20, height: 20, marginRight: 8 },
  lens: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 13,
    height: 13,
    borderRadius: 6.5,
    borderWidth: 2,
  },
  handle: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 2.5,
    height: 7,
    borderRadius: 1.5,
    transform: [{ rotate: '45deg' }],
  },
});

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function SearchScreen({ navigation }: Props) {
  const { colors, settings } = useSettings();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [query, setQuery] = useState('');
  const [state, setState] = useState<ScreenState>({ status: 'idle' });
  const inputRef = useRef<TextInput>(null);

  const runSearch = useCallback(
    async (term: string) => {
      setState({ status: 'loading' });
      const result = await fetchEverything(term, settings.pageSize);
      if (result.ok) {
        setState({ status: 'success', articles: result.value, submittedQuery: term });
      } else {
        setState({ status: 'error', message: result.error.message });
      }
    },
    [settings.pageSize],
  );

  const handleSubmit = useCallback(() => {
    const trimmed = query.trim();
    if (!trimmed) return;
    Keyboard.dismiss();
    runSearch(trimmed);
  }, [query, runSearch]);

  const handleClear = useCallback(() => {
    setQuery('');
    setState({ status: 'idle' });
    inputRef.current?.focus();
  }, []);

  return (
    <View style={styles.container}>
      {/* ── Search bar ─────────────────────────────────────────────────────── */}
      <View style={styles.searchBarWrapper}>
        <View style={styles.searchBar}>
          <SearchIcon tintColor={colors.textFaint} />
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="Search for any topic..."
            placeholderTextColor={colors.textFaint}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSubmit}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
            clearButtonMode="never"
          />
          {query.length > 0 && (
            <TouchableOpacity
              onPress={handleClear}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <View style={styles.clearBadge}>
                <Text style={styles.clearGlyph}>×</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ── Idle ───────────────────────────────────────────────────────────── */}
      {state.status === 'idle' && (
        <View style={styles.centered}>
          <Text style={styles.idleTitle}>Search for any topic...</Text>
          <Text style={styles.idleSubtitle}>
            Enter a keyword or phrase and press Return
          </Text>
        </View>
      )}

      {/* ── Loading ────────────────────────────────────────────────────────── */}
      {state.status === 'loading' && (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      )}

      {/* ── Error ──────────────────────────────────────────────────────────── */}
      {state.status === 'error' && (
        <View style={styles.centered}>
          <Text style={styles.errorTitle}>Search failed</Text>
          <Text style={styles.errorMessage}>{state.message}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => runSearch(query.trim())}
            activeOpacity={0.8}
          >
            <Text style={styles.retryLabel}>Try Again</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── No results ─────────────────────────────────────────────────────── */}
      {state.status === 'success' && state.articles.length === 0 && (
        <View style={styles.centered}>
          <Text style={styles.errorTitle}>No results</Text>
          <Text style={styles.idleSubtitle}>
            Nothing found for "{state.submittedQuery}".{'\n'}Try different keywords.
          </Text>
        </View>
      )}

      {/* ── Results ────────────────────────────────────────────────────────── */}
      {state.status === 'success' && state.articles.length > 0 && (
        <FlatList
          style={styles.list}
          contentContainerStyle={styles.listContent}
          data={state.articles}
          keyExtractor={item => item.url}
          renderItem={({ item }) => (
            <ArticleCard
              article={item}
              onPress={() =>
                navigation.navigate('ArticleDetail', { article: item })
              }
            />
          )}
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

function makeStyles(colors: Colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    // ── Search bar ───────────────────────────────────────────────────────────
    searchBarWrapper: {
      backgroundColor: colors.surface,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surfaceSecondary,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 9,
    },
    input: {
      flex: 1,
      fontSize: 16,
      color: colors.text,
      paddingVertical: 0,
    },
    clearBadge: {
      width: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: colors.textMuted,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 6,
    },
    clearGlyph: {
      fontSize: 14,
      lineHeight: 18,
      color: colors.surface,
      fontWeight: '600',
      textAlign: 'center',
      marginTop: -1,
    },

    // ── Centre layout ────────────────────────────────────────────────────────
    centered: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
    },
    idleTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.textSecondary,
      marginBottom: 8,
      textAlign: 'center',
    },
    idleSubtitle: {
      fontSize: 14,
      color: colors.textFaint,
      textAlign: 'center',
      lineHeight: 20,
    },
    errorTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
      textAlign: 'center',
    },
    errorMessage: {
      fontSize: 14,
      color: colors.textMuted,
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: 24,
    },
    retryButton: {
      backgroundColor: colors.accent,
      paddingHorizontal: 28,
      paddingVertical: 12,
      borderRadius: 8,
    },
    retryLabel: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.accentText,
      letterSpacing: 0.2,
    },

    // ── Results ──────────────────────────────────────────────────────────────
    list: {
      flex: 1,
    },
    listContent: {
      paddingVertical: 10,
    },
  });
}
