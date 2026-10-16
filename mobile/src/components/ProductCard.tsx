import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View
} from 'react-native';

import { router } from 'expo-router';
import { Product, Review } from '../types';
import { palette as c } from '../theme';

type ProductCardProps = {
  product: Product;
  review?: Review;
  onPress?: () => void;
};

export function ProductCard({
  product,
  review,
  onPress
}: ProductCardProps) {

  function handlePress() {
    if (onPress) {
      onPress();
      return;
    }

    router.push({
      pathname: '/product/[id]',
      params: { id: product.id }
    });
  }

  return (
    <Pressable
      style={styles.card}
      onPress={handlePress}
    >
      <View style={styles.image}>
        <Text style={styles.emoji}>
          {product.emoji}
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>

        <Text style={styles.brand}>
          {product.brand}
        </Text>

        <Text style={styles.category}>
          {product.category}
        </Text>
      </View>

      <View style={styles.rating}>
        <Text style={styles.ratingText}>
          {review ? `⭐ ${review.score}/10` : '☆'}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.card,
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: c.border,
  },

  image: {
    width: 62,
    height: 62,
    borderRadius: 14,
    backgroundColor: c.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
  },

  emoji: {
    fontSize: 29,
  },

  content: {
    flex: 1,
    paddingHorizontal: 14,
  },

  name: {
    fontSize: 16,
    fontWeight: '700',
    color: c.text,
  },

  brand: {
    color: c.muted,
    marginTop: 4,
    fontSize: 13,
  },

  category: {
    color: c.muted,
    marginTop: 4,
    fontSize: 12,
  },

  rating: {
    alignItems: 'flex-end',
  },

  ratingText: {
    color: c.text,
    fontWeight: '700',
    fontSize: 13,
  },
});
