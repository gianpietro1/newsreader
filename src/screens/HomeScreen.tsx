import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../types/navigation';
import type { Article } from '../types/news';
import type { Colors } from '../theme/colors';
import { fetchTopHeadlines } from '../services/newsApi';
import { ArticleCard } from '../components/ArticleCard';
import { useSettings } from '../hooks/useSettings';
import { useUnread } from '../hooks/useUnread';

type Props = NativeStackScreenProps<HomeStackParamList, 'HomeScreen'>;

type ScreenState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; articles: Article[] };

export default function HomeScreen({ navigation }: Props) {
  const { colors, settings } = useSettings();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { setUnreadCount, clearUnread } = useUnread();

  const [state, setState] = useState<ScreenState>({ status: 'loading' });
  const [refreshing, setRefreshing] = useState(false);

  // Track focus with a ref so the load callback always reads the latest value
  // without needing to be recreated when focus changes.
  const isFocusedRef = useRef(true);

  useFocusEffect(
    useCallback(() => {
      isFocusedRef.current = true;
      clearUnread();
      return () => {
        isFocusedRef.current = false;
      };
    }, [clearUnread]),
  );

  const load = useCallback(
    async (isRefresh = false) => {
      if (!isRefresh) setState({ status: 'loading' });

      const result = await fetchTopHeadlines(settings.country, settings.pageSize);

      if (result.ok) {
        setState({ status: 'success', articles: result.value });
        // Only set the badge when the user is on a different tab.
        // If they're looking at the list right now there's nothing "unread".
        if (!isFocusedRef.current) {
          setUnreadCount(result.value.length);
        }
      } else if (!isRefresh) {
        setState({ status: 'error', message: result.error.message });
      }
      // On refresh failure: keep existing articles, just hide the spinner

      if (isRefresh) setRefreshing(false);
    },
    [settings.country, settings.pageSize, setUnreadCount],
  );

  // Re-runs whenever country or pageSize changes (load reference changes)
  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load(true);
  }, [load]);

  if (state.status === 'loading') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  if (state.status === 'error') {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorTitle}>Couldn't load headlines</Text>
        <Text style={styles.errorMessage}>{state.message}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => load()}
          activeOpacity={0.8}
        >
          <Text style={styles.retryLabel}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.listContent}
      data={state.articles}
      keyExtractor={item => item.url}
      renderItem={({ item }) => (
        <ArticleCard
          article={item}
          onPress={() => navigation.navigate('ArticleDetail', { article: item })}
        />
      )}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.accent}
          colors={[colors.accent]}
        />
      }
      showsVerticalScrollIndicator={false}
    />
  );
}

function makeStyles(colors: Colors) {
  return StyleSheet.create({
    list: {
      flex: 1,
      backgroundColor: colors.background,
    },
    listContent: {
      paddingVertical: 10,
    },
    centered: {
      flex: 1,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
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
  });
}
