import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  StatusBar,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  Sparkles,
  ArrowRight
} from 'lucide-react-native';
import { theme } from '@/styles/theme';
import AppLogo from '@/components/common/AppLogo';

const ONBOARDING_COMPLETED_KEY = 'onboarding_completed';
const { width, height } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    // Animate in the content when component mounts
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleGetStarted = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true');
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Error saving onboarding status:', error);
      // Still navigate even if storage fails
      router.replace('/(tabs)');
    }
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <ImageBackground
        source={require('../assets/images/money-growth.jpg')}
        style={styles.container}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0.6)']}
          style={StyleSheet.absoluteFillObject}
        />
        
        <SafeAreaView style={styles.safeArea}>
          <Animated.View 
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              }
            ]}
          >
            {/* Main Content */}
            <View style={styles.mainContent}>
              {/* App Icon/Logo Area */}
              <Animated.View 
                style={[
                  styles.iconContainer,
                  { transform: [{ scale: scaleAnim }] }
                ]}
              >
                <AppLogo size={180} />
                <View style={styles.sparkleContainer}>
                  <Sparkles size={28} color="rgba(255,255,255,0.9)" />
                </View>
              </Animated.View>

              {/* App Title & Description */}
              <View style={styles.textContainer}>
                <Text style={styles.appTitle}>SmartSpend AI</Text>
                <Text style={styles.subtitle}>Expense Tracker</Text>
                <Text style={styles.description}>
                  Your intelligent expense tracking companion. 
                  Track spending, get insights, and take control of your finances with AI-powered analytics.
                </Text>
              </View>
            </View>

            {/* Bottom Section */}
            <View style={styles.bottomSection}>
              <TouchableOpacity
                style={styles.getStartedButton}
                onPress={handleGetStarted}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={['#4CAF50', '#45A049']}
                  style={styles.buttonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.getStartedText}>Get Started</Text>
                  <ArrowRight size={24} color="#ffffff" />
                </LinearGradient>
              </TouchableOpacity>

              <Text style={styles.footerText}>
                Start tracking your expenses today
              </Text>
            </View>
          </Animated.View>
        </SafeAreaView>
      </ImageBackground>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 32,
    paddingVertical: 20,
    justifyContent: 'space-between',
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 60,
  },
  sparkleContainer: {
    position: 'absolute',
    top: -15,
    right: -15,
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  appTitle: {
    fontSize: 42,
    fontWeight: '900',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 32,
    opacity: 0.9,
    letterSpacing: -0.5,
  },
  description: {
    fontSize: 18,
    color: '#ffffff',
    textAlign: 'center',
    lineHeight: 28,
    opacity: 0.85,
    maxWidth: width * 0.85,
    fontWeight: '400',
  },
  bottomSection: {
    alignItems: 'center',
    paddingBottom: 30,
  },
  getStartedButton: {
    borderRadius: 60,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
    marginBottom: 24,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 48,
    paddingVertical: 20,
    borderRadius: 60,
  },
  getStartedText: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '700',
    marginRight: 12,
    letterSpacing: -0.5,
  },
  footerText: {
    color: '#ffffff',
    fontSize: 16,
    opacity: 0.7,
    textAlign: 'center',
    fontWeight: '500',
  },
});