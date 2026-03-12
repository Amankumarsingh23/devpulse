// Loading Skeleton Component
import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useEffect, useRef } from 'react';

export function SkeletonCard() {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(0.3)).current;
  
  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);
  
  return (
    <Animated.View style={[styles.card, { backgroundColor: colors.card, opacity }]}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: colors.cardBorder }]} />
        <View style={styles.headerText}>
          <View style={[styles.titleLine, { backgroundColor: colors.cardBorder }]} />
          <View style={[styles.subtitleLine, { backgroundColor: colors.cardBorder }]} />
        </View>
      </View>
      <View style={[styles.descLine, { backgroundColor: colors.cardBorder }]} />
      <View style={[styles.descLineShort, { backgroundColor: colors.cardBorder }]} />
      <View style={styles.footer}>
        <View style={[styles.badge, { backgroundColor: colors.cardBorder }]} />
        <View style={[styles.stars, { backgroundColor: colors.cardBorder }]} />
      </View>
    </Animated.View>
  );
}

export function SkeletonList({ count = 5 }) {
  return (
    <View>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  headerText: {
    marginLeft: 12,
    flex: 1,
  },
  titleLine: {
    height: 16,
    width: '70%',
    borderRadius: 4,
    marginBottom: 8,
  },
  subtitleLine: {
    height: 12,
    width: '50%',
    borderRadius: 4,
  },
  descLine: {
    height: 14,
    width: '100%',
    borderRadius: 4,
    marginBottom: 8,
  },
  descLineShort: {
    height: 14,
    width: '60%',
    borderRadius: 4,
    marginBottom: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    height: 24,
    width: 80,
    borderRadius: 12,
  },
  stars: {
    height: 20,
    width: 60,
    borderRadius: 4,
  },
});

export default SkeletonCard;
