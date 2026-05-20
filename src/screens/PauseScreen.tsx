import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Animated,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import { NativeModules } from 'react-native';

// temp
const handlePress = () => {
    // 1. First, check if the module even exists on the bridge
    console.log("Checking Native Module status...", NativeModules);
    
    if (PauseModule) {
      console.log("Success: PauseModule detected on JavaScript side!");
      // 2. Call the function
      PauseModule.continueToApp('com.whatsapp');
    } else {
      console.error("Failure: PauseModule is undefined. Check your Package registration!");
    }
  };

//

const { width, height } = Dimensions.get('window');
const TOTAL_SECONDS = 15;

const {PauseModule} = NativeModules;

// Breathing cycle: 4s inhale, 4s hold, 4s exhale, 3s rest = 15s total
const BREATHING_PHASES = [
  { label: 'Inhale', duration: 4000 },
  { label: 'Hold', duration: 4000 },
  { label: 'Exhale', duration: 4000 },
  { label: 'Rest', duration: 3000 },
];

export default function PauseScreen() {
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [breathLabel, setBreathLabel] = useState('Inhale');
  const [done, setDone] = useState(false);

  // debug
  console.log(NativeModules);

  // Animations
  const outerScale = useRef(new Animated.Value(1)).current;
  const innerScale = useRef(new Animated.Value(0.7)).current;
  const outerOpacity = useRef(new Animated.Value(0.25)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;
  const buttonFade = useRef(new Animated.Value(0)).current;

  // Fade in on mount
  useEffect(() => {
    Animated.timing(fadeIn, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  // Countdown timer
  useEffect(() => {
    if (done) return;
    if (secondsLeft === 0) {
      setDone(true);
      Animated.timing(buttonFade, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
      return;
    }
    const timer = setTimeout(() => setSecondsLeft(s => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft, done]);

  // Breathing animation loop
  useEffect(() => {
    if (done) return;

    let cancelled = false;
    let phaseIndex = 0;
    let elapsed = 0;

    const runPhase = () => {
      if (cancelled) return;

      const phase = BREATHING_PHASES[phaseIndex % BREATHING_PHASES.length];
      setBreathLabel(phase.label);

      const isExpand = phase.label === 'Inhale' || phase.label === 'Hold';
      const targetOuter = isExpand ? 1.25 : 1;
      const targetInner = isExpand ? 1 : 0.7;
      const targetOpacity = isExpand ? 0.5 : 0.2;

      Animated.parallel([
        Animated.timing(outerScale, {
          toValue: targetOuter,
          duration: phase.duration,
          useNativeDriver: true,
        }),
        Animated.timing(innerScale, {
          toValue: targetInner,
          duration: phase.duration,
          useNativeDriver: true,
        }),
        Animated.timing(outerOpacity, {
          toValue: targetOpacity,
          duration: phase.duration,
          useNativeDriver: true,
        }),
      ]).start(() => {
        elapsed += phase.duration;
        phaseIndex++;
        if (!cancelled && elapsed < TOTAL_SECONDS * 1000) {
          runPhase();
        }
      });
    };

    runPhase();
    return () => {
      cancelled = true;
    };
  }, [done]);

  const formatTime = (s: number) => {
    return `0:${s.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Background gradient circles */}
      <View style={styles.bgCircle1} />
      <View style={styles.bgCircle2} />

      <Animated.View style={[styles.content, { opacity: fadeIn }]}>

        {/* Title */}
        <View style={styles.header}>
          <Text style={styles.eyebrow}>TAKE A MOMENT</Text>
          <Text style={styles.title}>Pause & Breathe</Text>
        </View>

        {/* Orb */}
        <View style={styles.orbContainer}>
          {/* Outer glow ring */}
          <Animated.View
            style={[
              styles.outerRing,
              {
                transform: [{ scale: outerScale }],
                opacity: outerOpacity,
              },
            ]}
          />
          {/* Middle ring */}
          <Animated.View
            style={[
              styles.middleRing,
              { transform: [{ scale: Animated.multiply(outerScale, 0.88) }] },
            ]}
          />
          {/* Core orb */}
          <Animated.View
            style={[
              styles.coreOrb,
              { transform: [{ scale: innerScale }] },
            ]}
          >
            {/* Countdown inside orb */}
            {!done ? (
              <View style={styles.countdownInner}>
                <Text style={styles.countdownNumber}>{formatTime(secondsLeft)}</Text>
              </View>
            ) : (
              <Text style={styles.checkmark}>✓</Text>
            )}
          </Animated.View>
        </View>

        {/* Breath label */}
        {!done && (
          <View style={styles.breathLabelContainer}>
            <Text style={styles.breathLabel}>{breathLabel}</Text>
            <View style={styles.breathDots}>
              {BREATHING_PHASES.map((p, i) => (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    p.label === breathLabel && styles.dotActive,
                  ]}
                />
              ))}
            </View>
          </View>
        )}

        {/* Done message */}
        {done && (
          <Animated.View style={[styles.doneTextContainer, { opacity: buttonFade }]}>
            <Text style={styles.doneText}>You're ready to continue</Text>
          </Animated.View>
        )}

        {/* Spacer */}
        <View style={styles.spacer} />

        {/* Buttons */}
        <Animated.View style={[styles.buttonRow, { opacity: done ? buttonFade : 0.0 }]}>
          <Pressable
            style={({ pressed }) => [styles.btnExit, pressed && styles.btnPressed]}
            onPress={handlePress}
            disabled={!done}
          >
            <Text style={styles.btnExitText}>Exit</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.btnContinue, pressed && styles.btnPressed]}
            onPress={() => {
                    console.log('Continue to app');

                    PauseModule.continueToApp(
                        'com.whatsapp')
                }
            }
            disabled={false}
          >
            <Text style={styles.btnContinueText}>Continue</Text>
          </Pressable>
        </Animated.View>

        {/* Hint while waiting */}
        {!done && (
          <Text style={styles.hint}>Follow the orb — breathe with it</Text>
        )}

      </Animated.View>
    </View>
  );
}

const ORB_SIZE = width * 0.58;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080f1e',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Ambient background
  bgCircle1: {
    position: 'absolute',
    width: width * 1.4,
    height: width * 1.4,
    borderRadius: width * 0.7,
    backgroundColor: '#0a2a4a',
    top: -width * 0.5,
    left: -width * 0.2,
    opacity: 0.5,
  },
  bgCircle2: {
    position: 'absolute',
    width: width * 1.2,
    height: width * 1.2,
    borderRadius: width * 0.6,
    backgroundColor: '#051829',
    bottom: -width * 0.4,
    right: -width * 0.2,
    opacity: 0.6,
  },

  content: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    paddingTop: 72,
    paddingBottom: 48,
    paddingHorizontal: 24,
  },

  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 4,
    color: '#3ab5c8',
    marginBottom: 8,
    opacity: 0.8,
  },
  title: {
    fontSize: 32,
    fontWeight: '300',
    color: '#e8f4f8',
    letterSpacing: 0.5,
  },

  // Orb
  orbContainer: {
    width: ORB_SIZE * 1.5,
    height: ORB_SIZE * 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerRing: {
    position: 'absolute',
    width: ORB_SIZE * 1.3,
    height: ORB_SIZE * 1.3,
    borderRadius: ORB_SIZE * 0.65,
    backgroundColor: '#1a9fbd',
  },
  middleRing: {
    position: 'absolute',
    width: ORB_SIZE * 1.08,
    height: ORB_SIZE * 1.08,
    borderRadius: ORB_SIZE * 0.54,
    borderWidth: 1.5,
    borderColor: 'rgba(58, 181, 200, 0.4)',
    backgroundColor: 'transparent',
  },
  coreOrb: {
    width: ORB_SIZE,
    height: ORB_SIZE,
    borderRadius: ORB_SIZE / 2,
    backgroundColor: '#1a6f8a',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#3ab5c8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 40,
    elevation: 20,
    // inner radial feel
    borderWidth: 1,
    borderColor: 'rgba(100, 210, 230, 0.3)',
  },
  countdownInner: {
    alignItems: 'center',
  },
  countdownNumber: {
    fontSize: 44,
    fontWeight: '200',
    color: '#e0f7fc',
    letterSpacing: 2,
  },
  checkmark: {
    fontSize: 52,
    color: '#e0f7fc',
    fontWeight: '200',
  },

  // Breath label
  breathLabelContainer: {
    alignItems: 'center',
    marginTop: 32,
  },
  breathLabel: {
    fontSize: 20,
    fontWeight: '300',
    color: '#b2e4ee',
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  breathDots: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#1a4a5a',
  },
  dotActive: {
    backgroundColor: '#3ab5c8',
    transform: [{ scale: 1.3 }],
  },

  // Done state
  doneTextContainer: {
    marginTop: 28,
  },
  doneText: {
    fontSize: 16,
    fontWeight: '300',
    color: '#7cd4e0',
    letterSpacing: 1,
  },

  spacer: {
    flex: 1,
  },

  // Buttons
  buttonRow: {
    flexDirection: 'row',
    gap: 16,
    width: '100%',
    marginBottom: 16,
  },
  btnExit: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(58, 181, 200, 0.35)',
    alignItems: 'center',
    backgroundColor: 'rgba(26, 111, 138, 0.12)',
  },
  btnContinue: {
    flex: 2,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: '#1a9fbd',
    alignItems: 'center',
    shadowColor: '#3ab5c8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  btnPressed: {
    opacity: 0.72,
    transform: [{ scale: 0.97 }],
  },
  btnExitText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#7cd4e0',
    letterSpacing: 0.5,
  },
  btnContinueText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e8f4f8',
    letterSpacing: 0.5,
  },

  hint: {
    fontSize: 13,
    color: 'rgba(120, 190, 205, 0.5)',
    letterSpacing: 0.5,
    fontStyle: 'italic',
  },
});