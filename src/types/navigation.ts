import type { NavigatorScreenParams } from '@react-navigation/native';
import type { Article } from './news';

export type HomeStackParamList = {
  HomeScreen: undefined;
  ArticleDetail: { article: Article };
};

export type SearchStackParamList = {
  SearchScreen: undefined;
  ArticleDetail: { article: Article };
};

export type RootTabParamList = {
  Home: NavigatorScreenParams<HomeStackParamList> | undefined;
  Search: NavigatorScreenParams<SearchStackParamList> | undefined;
  Settings: undefined;
};
