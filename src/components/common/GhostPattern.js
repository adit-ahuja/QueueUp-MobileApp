// src/components/common/GhostPattern.js
// Ghost Order Protection — Animated Pattern Component
// Drop into: QueueUp/src/components/common/GhostPattern.js
//
// Dependencies (already in Soham's project):
//   react-native-reanimated@^3.6.2  (Reanimated 2 API)
//   react-native-svg                (for ring rendering)
//
// Install react-native-svg if not present:
//   npm install react-native-svg
//   cd ios && pod install

import React, { useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  cancelAnimation,
  runOnJS,
} from 'react-native-reanimated';
import Svg, { Circle, G, Path } from 'react-native-svg';

// ─── Ring Arc Component ───────────────────────────────────────────────────────
// Renders one arc segment of a ring using SVG path.
// Each ring has N equally spaced arc segments with small gaps between them.

const RingArc = ({ cx, cy, radius, startAngle, endAngle, color, strokeWidth }) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const x1 = cx + radius * Math.cos(toRad(startAngle));
  const y1 = cy + radius * Math.sin(toRad(startAngle));
  const x2 = cx + radius * Math.cos(toRad(endAngle));
  const y2 = cy + radius * Math.sin(toRad(endAngle));
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  return (
    <Path
      d={`M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      fill="none"
    />
  );
};

// ─── Animated Ring ────────────────────────────────────────────────────────────
// One full ring = N arc segments rotating continuously.
// direction: 1 = clockwise, -1 = counter-clockwise

const AnimatedRing = ({ ring, radius, strokeWidth, size }) => {
  const rotation = useSharedValue(0);
  const cx = size / 2;
  const cy = size / 2;
  const GAP_DEG = 8; // gap between arc segments in degrees

  useEffect(() => {
    // Cancel any previous animation before starting a new one
    cancelAnimation(rotation);
    rotation.value = 0;

    rotation.value = withRepeat(
      withTiming(ring.direction * 360, {
        duration: ring.speed,
        easing: Easing.linear,
      }),
      -1, // infinite
      false
    );

    return () => cancelAnimation(rotation);
  }, [ring.speed, ring.direction, ring.color]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const segmentAngle = 360 / ring.segs;
  const segments = Array.from({ length: ring.segs }, (_, i) => {
    const start = i * segmentAngle + GAP_DEG / 2;
    const end = (i + 1) * segmentAngle - GAP_DEG / 2;
    return { start, end };
  });

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFillObject,
        { width: size, height: size },
        animStyle,
      ]}
    >
      <Svg width={size} height={size}>
        {segments.map((seg, i) => (
          <RingArc
            key={i}
            cx={cx}
            cy={cy}
            radius={radius}
            startAngle={seg.start}
            endAngle={seg.end}
            color={ring.color}
            strokeWidth={strokeWidth}
          />
        ))}
      </Svg>
    </Animated.View>
  );
};

// ─── GhostPattern ─────────────────────────────────────────────────────────────
// Main component. Soham drops this into OrderTrackerScreen and StallOrderDetailScreen.
//
// Props:
//   pattern      {object}   — the pattern object from fetchGhostPattern().pattern
//   centerCode   {string}   — 3-char code from fetchGhostPattern().pattern.code  (e.g. "K7M")
//   size         {number}   — overall diameter in dp (default 200)
//   expired      {boolean}  — true when order is collected → shows expired state
//   loading      {boolean}  — true while fetching → shows spinner placeholder

const RING_RADII       = [82, 60, 38]; // outer → inner
const RING_STROKE_WIDTHS = [9, 8, 7];

const GhostPattern = ({
  pattern,
  centerCode,
  size = 200,
  expired = false,
  loading = false,
}) => {
  if (loading) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <View style={styles.loadingRing} />
        <Text style={styles.loadingText}>Generating...</Text>
      </View>
    );
  }

  if (expired) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <View style={styles.expiredCircle}>
          <Text style={styles.expiredIcon}>✕</Text>
          <Text style={styles.expiredText}>Collected</Text>
        </View>
      </View>
    );
  }

  if (!pattern || !pattern.rings) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <Text style={styles.loadingText}>Waiting for order...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {pattern.rings.map((ring, i) => (
        <AnimatedRing
          key={`ring-${i}-${ring.color}-${ring.speed}`}
          ring={ring}
          radius={RING_RADII[i]}
          strokeWidth={RING_STROKE_WIDTHS[i]}
          size={size}
        />
      ))}
      {/* Center code — human readable fallback for stall owner */}
      <View style={styles.center}>
        <Text style={styles.centerCode}>{centerCode}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerCode: {
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: 6,
    color: '#1a1a1a',
    fontFamily: 'monospace',
  },
  loadingRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#E0E0E0',
    position: 'absolute',
  },
  loadingText: {
    fontSize: 13,
    color: '#999',
    marginTop: 56,
  },
  expiredCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FFF0F0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFCCCC',
  },
  expiredIcon: {
    fontSize: 28,
    color: '#E24B4A',
  },
  expiredText: {
    fontSize: 12,
    color: '#E24B4A',
    marginTop: 4,
    fontWeight: '500',
  },
});

export default GhostPattern;
