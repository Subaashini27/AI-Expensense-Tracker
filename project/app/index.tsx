import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { theme } from '@/styles/theme';

const ONBOARDING_COMPLETED_KEY = 'onboarding_completed';

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        const hasCompletedOnboarding = await AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY);
        
        // Add a small delay for a smoother transition
        setTimeout(() => {
                  if (hasCompletedOnboarding === 'true') {
          router.replace('/(tabs)');
        } else {
          router.replace('/home');
        }
        }, 1000);
      } catch (error) {
        console.error('Error checking onboarding status:', error);
        // Default to showing home if there's an error
        router.replace('/home');
      }
    };

    checkOnboardingStatus();
  }, [router]);

  return (
    <LinearGradient
      colors={theme.gradients.primary}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <View style={styles.content}>
        {/* You could add a loading spinner or logo here */}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
