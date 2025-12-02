import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'dart:math' as math;

class WelcomeScreen extends StatefulWidget {
  const WelcomeScreen({super.key});

  @override
  State<WelcomeScreen> createState() => _WelcomeScreenState();
}

class _WelcomeScreenState extends State<WelcomeScreen>
    with TickerProviderStateMixin {
  late AnimationController _logoController;
  late AnimationController _contentController;
  late AnimationController _buttonController;
  late AnimationController _gradientController;
  
  late Animation<double> _logoScale;
  late Animation<double> _logoFloat;
  late Animation<double> _fadeIn;
  late Animation<Offset> _slideUp;
  late Animation<double> _buttonPulse;

  @override
  void initState() {
    super.initState();

    // Logo animations
    _logoController = AnimationController(
      duration: const Duration(milliseconds: 1200),
      vsync: this,
    );
    
    _logoScale = CurvedAnimation(
      parent: _logoController,
      curve: Curves.elasticOut,
    );
    
    // Floating animation
    _logoController.addStatusListener((status) {
      if (status == AnimationStatus.completed) {
        _logoController.repeat(reverse: true);
      }
    });
    
    _logoFloat = Tween<double>(begin: 0, end: 10).animate(
      CurvedAnimation(parent: _logoController, curve: Curves.easeInOut),
    );

    // Content animations
    _contentController = AnimationController(
      duration: const Duration(milliseconds: 800),
      vsync: this,
    );
    
    _fadeIn = CurvedAnimation(
      parent: _contentController,
      curve: Curves.easeIn,
    );
    
    _slideUp = Tween<Offset>(
      begin: const Offset(0, 0.3),
      end: Offset.zero,
    ).animate(CurvedAnimation(
      parent: _contentController,
      curve: Curves.easeOut,
    ));

    // Button pulse animation
    _buttonController = AnimationController(
      duration: const Duration(milliseconds: 1500),
      vsync: this,
    )..repeat(reverse: true);
    
    _buttonPulse = Tween<double>(begin: 1.0, end: 1.02).animate(
      CurvedAnimation(parent: _buttonController, curve: Curves.easeInOut),
    );

    // Gradient animation (very subtle)
    _gradientController = AnimationController(
      duration: const Duration(seconds: 8),
      vsync: this,
    )..repeat();

    // Start animations
    _logoController.forward();
    Future.delayed(const Duration(milliseconds: 300), () {
      _contentController.forward();
    });
  }

  @override
  void dispose() {
    _logoController.dispose();
    _contentController.dispose();
    _buttonController.dispose();
    _gradientController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              Color(0xFF1A1A2E),
              Color(0xFF16213E),
              Color(0xFF0F3460),
            ],
          ),
        ),
            child: Stack(
              children: [
                // Minimal background particles (only 3-5 for subtle effect)
                ...List.generate(3, (index) => _buildFloatingParticle(index)),
                
                // Main content
                SafeArea(
                  child: SingleChildScrollView(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 24.0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.center,
                      children: [
                        const SizedBox(height: 60),
                        
                        // Animated App Logo
                        AnimatedBuilder(
                          animation: _logoController,
                          builder: (context, child) {
                            return Transform.translate(
                              offset: Offset(0, -_logoFloat.value),
                              child: Transform.scale(
                                scale: _logoScale.value,
                                child: Container(
                                  width: 140,
                                  height: 140,
                                  decoration: BoxDecoration(
                                    borderRadius: BorderRadius.circular(35),
                                    gradient: const LinearGradient(
                                      begin: Alignment.topLeft,
                                      end: Alignment.bottomRight,
                                      colors: [
                                        Color(0xFF4ECDC4),
                                        Color(0xFF44A08D),
                                        Color(0xFF093637),
                                      ],
                                    ),
                                    boxShadow: [
                                      BoxShadow(
                                        color: const Color(0xFF4ECDC4).withOpacity(0.3),
                                        blurRadius: 20,
                                        spreadRadius: 3,
                                      ),
                                    ],
                                  ),
                                  child: const Icon(
                                    Icons.account_balance_wallet,
                                    size: 70,
                                    color: Colors.white,
                                  ),
                                ),
                              ),
                            );
                          },
                        ),
                          
                          const SizedBox(height: 40),
                          
                          // Animated Title with Gradient
                          FadeTransition(
                            opacity: _fadeIn,
                            child: SlideTransition(
                              position: _slideUp,
                              child: ShaderMask(
                                shaderCallback: (bounds) => const LinearGradient(
                                  colors: [
                                    Color(0xFF4ECDC4),
                                    Color(0xFF44A08D),
                                  ],
                                ).createShader(bounds),
                                child: const Text(
                                  'AI Expense Tracker',
                                  style: TextStyle(
                                    fontSize: 36,
                                    fontWeight: FontWeight.bold,
                                    color: Colors.white,
                                    letterSpacing: 1.2,
                                  ),
                                  textAlign: TextAlign.center,
                                ),
                              ),
                            ),
                          ),
                          
                          const SizedBox(height: 16),
                          
                          // Punchy Tagline
                          FadeTransition(
                            opacity: _fadeIn,
                            child: const Text(
                              'Stop wondering where your money goes',
                              style: TextStyle(
                                fontSize: 18,
                                color: Color(0xFF4ECDC4),
                                fontWeight: FontWeight.w600,
                              ),
                              textAlign: TextAlign.center,
                            ),
                          ),
                          
                          const SizedBox(height: 8),
                          
                          // Subtitle
                          FadeTransition(
                            opacity: _fadeIn,
                            child: Text(
                              'Your AI financial sidekick with smart insights',
                              style: TextStyle(
                                fontSize: 16,
                                color: Colors.white.withOpacity(0.7),
                                fontWeight: FontWeight.w300,
                              ),
                              textAlign: TextAlign.center,
                            ),
                          ),
                          
                          const SizedBox(height: 40),
                          
                          // Trust Badge
                          FadeTransition(
                            opacity: _fadeIn,
                            child: _buildTrustBadge(),
                          ),
                          
                          const SizedBox(height: 40),
                          
                          // Features with staggered animation
                          _buildAnimatedFeature(
                            delay: 400,
                            icon: Icons.camera_alt,
                            emoji: '',
                            title: 'Receipt Scanning',
                            description: 'Snap and AI reads instantly',
                          ),
                          
                          const SizedBox(height: 24),
                          
                          _buildAnimatedFeature(
                            delay: 600,
                            icon: Icons.analytics,
                            emoji: '',
                            title: 'Smart Analytics',
                            description: 'Understand your spending patterns',
                          ),
                          
                          const SizedBox(height: 24),
                          
                          _buildAnimatedFeature(
                            delay: 800,
                            icon: Icons.category,
                            emoji: '',
                            title: 'Auto Categorization',
                            description: 'AI organizes expenses automatically',
                          ),
                          
                          const SizedBox(height: 50),
                          
                          // Enhanced Get Started Button
                          AnimatedBuilder(
                            animation: _buttonPulse,
                            builder: (context, child) {
                              return Transform.scale(
                                scale: _buttonPulse.value,
                                child: Container(
                                  width: double.infinity,
                                  height: 60,
                                  decoration: BoxDecoration(
                                    borderRadius: BorderRadius.circular(30),
                                    gradient: const LinearGradient(
                                      colors: [
                                        Color(0xFF4ECDC4),
                                        Color(0xFF44A08D),
                                      ],
                                    ),
                                    boxShadow: [
                                      BoxShadow(
                                        color: const Color(0xFF4ECDC4).withOpacity(0.5),
                                        blurRadius: 20,
                                        spreadRadius: 2,
                                      ),
                                    ],
                                  ),
                                  child: ElevatedButton(
                                    onPressed: () {
                                      context.go('/dashboard');
                                    },
                                    style: ElevatedButton.styleFrom(
                                      backgroundColor: Colors.transparent,
                                      foregroundColor: Colors.white,
                                      elevation: 0,
                                      shadowColor: Colors.transparent,
                                      shape: RoundedRectangleBorder(
                                        borderRadius: BorderRadius.circular(30),
                                      ),
                                    ),
                                    child: const Row(
                                      mainAxisAlignment: MainAxisAlignment.center,
                                      children: [
                                        Text(
                                          'Get Started Free',
                                          style: TextStyle(
                                            fontSize: 20,
                                            fontWeight: FontWeight.bold,
                                            letterSpacing: 0.5,
                                          ),
                                        ),
                                        SizedBox(width: 12),
                                        Icon(Icons.arrow_forward, size: 24),
                                      ],
                                    ),
                                  ),
                                ),
                              );
                            },
                          ),
                          
                          const SizedBox(height: 12),
                          
                          // Microcopy under button
                          Text(
                            'No credit card required • Bank-level security',
                            style: TextStyle(
                              color: Colors.white.withOpacity(0.5),
                              fontSize: 13,
                            ),
                          ),
                          
                          const SizedBox(height: 30),
                          
                          // Secondary Dashboard Button
                          OutlinedButton(
                            onPressed: () {
                              context.go('/dashboard');
                            },
                            style: OutlinedButton.styleFrom(
                              foregroundColor: const Color(0xFF4ECDC4),
                              side: const BorderSide(
                                color: Color(0xFF4ECDC4),
                                width: 2,
                              ),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(25),
                              ),
                              padding: const EdgeInsets.symmetric(
                                horizontal: 32,
                                vertical: 14,
                              ),
                            ),
                            child: const Text(
                              'Enter Dashboard',
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                          
                          const SizedBox(height: 40),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildTrustBadge() {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.1),
        borderRadius: BorderRadius.circular(25),
        border: Border.all(
          color: const Color(0xFF4ECDC4).withOpacity(0.3),
          width: 1,
        ),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Icon(
            Icons.star,
            color: Color(0xFFFFD700),
            size: 20,
          ),
          const SizedBox(width: 8),
          Text(
            'Trusted by 10,000+ smart spenders',
            style: TextStyle(
              color: Colors.white.withOpacity(0.9),
              fontSize: 14,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAnimatedFeature({
    required int delay,
    required IconData icon,
    required String emoji,
    required String title,
    required String description,
  }) {
    return TweenAnimationBuilder<double>(
      duration: const Duration(milliseconds: 600),
      tween: Tween(begin: 0.0, end: 1.0),
      curve: Curves.easeOut,
      builder: (context, value, child) {
        return Transform.translate(
          offset: Offset(0, 30 * (1 - value)),
          child: Opacity(
            opacity: value,
            child: child,
          ),
        );
      },
      child: Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(16),
          gradient: LinearGradient(
            colors: [
              Colors.white.withOpacity(0.08),
              Colors.white.withOpacity(0.04),
            ],
          ),
          border: Border.all(
            color: const Color(0xFF4ECDC4).withOpacity(0.15),
            width: 1,
          ),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.05),
              blurRadius: 8,
              spreadRadius: 1,
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: 56,
              height: 56,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(12),
                color: const Color(0xFF4ECDC4).withOpacity(0.15),
              ),
              child: Center(
                child: Icon(
                  icon,
                  color: const Color(0xFF4ECDC4),
                  size: 28,
                ),
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: Colors.white,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    description,
                    style: TextStyle(
                      fontSize: 14,
                      color: Colors.white.withOpacity(0.7),
                      fontWeight: FontWeight.w400,
                    ),
                  ),
                ],
              ),
            ),
            Icon(
              Icons.arrow_forward_ios,
              color: const Color(0xFF4ECDC4).withOpacity(0.5),
              size: 16,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFloatingParticle(int index) {
    final random = math.Random(index);
    final size = random.nextDouble() * 4 + 2;
    final left = random.nextDouble() * 100;
    final top = random.nextDouble() * 100;
    final duration = random.nextInt(3000) + 2000;
    
    return Positioned(
      left: MediaQuery.of(context).size.width * (left / 100),
      top: MediaQuery.of(context).size.height * (top / 100),
      child: TweenAnimationBuilder<double>(
        duration: Duration(milliseconds: duration),
        tween: Tween(begin: 0.0, end: 1.0),
        curve: Curves.easeInOut,
        onEnd: () {
          setState(() {});
        },
        builder: (context, value, child) {
          return Transform.translate(
            offset: Offset(0, -20 * value),
            child: Opacity(
              opacity: (1 - value) * 0.3,
              child: Container(
                width: size,
                height: size,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: const Color(0xFF4ECDC4).withOpacity(0.3),
                  boxShadow: [
                    BoxShadow(
                      color: const Color(0xFF4ECDC4).withOpacity(0.2),
                      blurRadius: 4,
                    ),
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}