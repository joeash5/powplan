import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Snowflake {
  id: number;
  x: Animated.Value;
  y: Animated.Value;
  size: number;
  opacity: Animated.Value;
  duration: number;
}

export default function SnowAnimation() {
  const snowflakes = useRef<Snowflake[]>([]);

  useEffect(() => {
    // Create snowflakes
    const flakes: Snowflake[] = [];
    const flakeCount = 50; // Number of snowflakes

    for (let i = 0; i < flakeCount; i++) {
      flakes.push({
        id: i,
        x: new Animated.Value(Math.random() * SCREEN_WIDTH),
        y: new Animated.Value(-20 - Math.random() * 100),
        size: Math.random() * 4 + 2, // Size between 2-6
        opacity: new Animated.Value(Math.random() * 0.5 + 0.3), // Opacity between 0.3-0.8
        duration: Math.random() * 3000 + 2000, // Duration between 2-5 seconds
      });
    }

    snowflakes.current = flakes;

    // Animate each snowflake
    flakes.forEach((flake) => {
      const animateFlake = () => {
        // Reset position
        flake.y.setValue(-20);
        flake.x.setValue(Math.random() * SCREEN_WIDTH);

        // Animate falling
        Animated.parallel([
          Animated.timing(flake.y, {
            toValue: SCREEN_HEIGHT + 20,
            duration: flake.duration,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(flake.x, {
              toValue: flake.x._value + (Math.random() * 100 - 50), // Slight horizontal drift
              duration: flake.duration / 2,
              useNativeDriver: true,
            }),
            Animated.timing(flake.x, {
              toValue: flake.x._value + (Math.random() * 100 - 50),
              duration: flake.duration / 2,
              useNativeDriver: true,
            }),
          ]),
        ]).start(() => {
          // Loop animation
          animateFlake();
        });
      };

      // Start animation with delay
      setTimeout(() => {
        animateFlake();
      }, Math.random() * 2000);
    });
  }, []);

  return (
    <View style={styles.container} pointerEvents="none">
      {snowflakes.current.map((flake) => (
        <Animated.View
          key={flake.id}
          style={[
            styles.snowflake,
            {
              width: flake.size,
              height: flake.size,
              borderRadius: flake.size / 2,
              opacity: flake.opacity,
              transform: [
                { translateX: flake.x },
                { translateY: flake.y },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  snowflake: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
  },
});
