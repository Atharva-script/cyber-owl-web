import 'package:flutter/material.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import 'package:flutter/services.dart';
import 'dart:math' as math;
import '../services/auth_service.dart';
import '../theme/theme_manager.dart';
import '../theme/app_colors.dart';
import 'splash_transition_screen.dart';
import '../widgets/toxi_guard_logo.dart';
import '../widgets/forgot_code_dialog.dart';
import '../widgets/forgot_password_dialog.dart';
import '../data/countries.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen>
    with TickerProviderStateMixin {
  static const Color kPrimaryBlue = Color(0xFF1E66FF);

  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _secretCodeController = TextEditingController();

  // Register Form
  final _formKeyReg = GlobalKey<FormState>();
  final _nameRegController = TextEditingController();
  final _emailRegController = TextEditingController();
  final _passwordRegController = TextEditingController();
  // Extended Registration Fields
  final _phoneController = TextEditingController();
  final _countryController = TextEditingController();
  final _ageController = TextEditingController();
  final _parentEmailController = TextEditingController();
  final _secretCodeRegController = TextEditingController();

  bool _isPasswordVisible = false;
  bool _isSecretCodeVisible = false;
  bool _rememberMe = false;
  bool _isLoading = false;
  bool _isRegisterLoading = false;

  late AnimationController _animationController;
  late Animation<double> _fadeAnimation;
  late Animation<Offset> _slideAnimation;
  late Animation<double> _scaleAnimation;
  late AnimationController _pulseController;
  late AnimationController _logoRotationController;

  // Flip Animation
  late AnimationController _flipController;
  late Animation<double> _flipAnimation;
  bool _showRegister = false;

  // Focus Nodes for input fields
  late FocusNode _emailFocus;
  late FocusNode _passwordFocus;

  // Theme-aware color getters
  Color get _backgroundColor =>
      themeManager.isDarkMode ? Colors.black : Colors.white;
  Color get _cardColor => themeManager.isDarkMode
      ? const Color.fromARGB(255, 0, 0, 0)
      : Colors.white;
  Color get _textPrimary =>
      themeManager.isDarkMode ? Colors.white : Colors.black;
  Color get _textSecondary => themeManager.isDarkMode
      ? const Color.fromARGB(255, 202, 200, 200)
      : Colors.grey.shade600;
  Color get _inputBorderColor => themeManager.isDarkMode
      ? Colors.white.withValues(alpha: 0.3)
      : Colors.grey.shade300;
  Color get _cardBorderColor => themeManager.isDarkMode
      ? Colors.white.withValues(alpha: 0.1)
      : Colors.grey.shade200;

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 800),
    );

    _logoRotationController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 10),
    )..repeat();

    _flipController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 800),
    );

    _flipAnimation = Tween<double>(begin: 0, end: 1).animate(
      CurvedAnimation(parent: _flipController, curve: Curves.easeInOutCubic),
    );

    _fadeAnimation = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(parent: _animationController, curve: Curves.easeOut),
    );

    _slideAnimation = Tween<Offset>(
      begin: const Offset(0, 0.1),
      end: Offset.zero,
    ).animate(
        CurvedAnimation(parent: _animationController, curve: Curves.easeOut));

    _scaleAnimation = Tween<double>(begin: 0.95, end: 1.0).animate(
      CurvedAnimation(parent: _animationController, curve: Curves.easeOut),
    );

    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 2),
    )..repeat(reverse: true);

    _emailFocus = FocusNode();
    _passwordFocus = FocusNode();

    _animationController.forward();
  }

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    _nameRegController.dispose();
    _emailRegController.dispose();
    _passwordRegController.dispose();
    _phoneController.dispose();
    _countryController.dispose();
    _ageController.dispose();
    _parentEmailController.dispose();

    _animationController.dispose();
    _pulseController.dispose();
    _logoRotationController.dispose();
    _flipController.dispose();
    _emailFocus.dispose();
    _passwordFocus.dispose();
    _secretCodeController.dispose();
    super.dispose();
  }

  void _handleLogin() async {
    if (_formKey.currentState!.validate()) {
      HapticFeedback.mediumImpact();
      setState(() => _isLoading = true);

      try {
        await AuthService.login(
          email: _emailController.text.trim(),
          password: _passwordController.text,
          secretCode: _secretCodeController.text.trim(),
          rememberMe: _rememberMe,
        );

        if (mounted) {
          Navigator.pushReplacement(
            context,
            MaterialPageRoute(
              builder: (context) => const SplashTransitionScreen(),
            ),
          );
        }
      } catch (e) {
        if (mounted) {
          _showErrorDialog(e.toString().replaceFirst('Exception: ', ''));
        }
      } finally {
        if (mounted) {
          setState(() => _isLoading = false);
        }
      }
    }
  }

  void _showErrorDialog(String message) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        backgroundColor: Colors.white,
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.red.shade50,
                shape: BoxShape.circle,
              ),
              child: Icon(Icons.error_outline_rounded,
                  size: 48, color: Colors.red.shade400),
            ),
            const SizedBox(height: 20),
            const Text(
              'Login Failed',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
                color: Color(0xFF1a1a2e),
              ),
            ),
            const SizedBox(height: 12),
            Text(
              message,
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 14, color: Colors.grey[600]),
            ),
            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => Navigator.pop(context),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF6366f1),
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(14),
                  ),
                ),
                child: const Text('Try Again',
                    style: TextStyle(color: Colors.white, fontSize: 16)),
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final size = MediaQuery.of(context).size;
    final isDesktop = size.width > 800;

    return AnimatedBuilder(
      animation: themeManager,
      builder: (context, _) {
        return Scaffold(
          backgroundColor: _backgroundColor,
          body: Stack(
            children: [
              Row(
                children: [
                  // LEFT SIDE: Login/Sign Up System
                  Expanded(
                    flex: isDesktop ? 5 : 10,
                    child: Stack(
                      children: [
                        SafeArea(
                          child: Center(
                            child: ScrollConfiguration(
                              behavior: ScrollConfiguration.of(context)
                                  .copyWith(scrollbars: false),
                              child: SingleChildScrollView(
                                padding: const EdgeInsets.symmetric(
                                    horizontal: 48, vertical: 40),
                                child: FadeTransition(
                                  opacity: _fadeAnimation,
                                  child: SlideTransition(
                                    position: _slideAnimation,
                                    child: ScaleTransition(
                                      scale: _scaleAnimation,
                                      child: ConstrainedBox(
                                        constraints:
                                            const BoxConstraints(maxWidth: 350),
                                        child: Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.start,
                                          children: [
                                            // Logo and App Name
                                            // Logo and App Name
                                            Transform.translate(
                                              offset: const Offset(
                                                  -60, 0), // Shift block left
                                              child: FittedBox(
                                                fit: BoxFit.scaleDown,
                                                alignment: Alignment.centerLeft,
                                                child: Row(
                                                  crossAxisAlignment:
                                                      CrossAxisAlignment.center,
                                                  children: [
                                                    // Scaled up logo
                                                    Transform.scale(
                                                      scale: 1.8,
                                                      child:
                                                          const ToxiGuardLogo(
                                                        size: 150,
                                                        // No rotation animation as per branding
                                                      ),
                                                    ),
                                                    // Pull text closer (adjusted for scale)
                                                    Transform.translate(
                                                      offset:
                                                          const Offset(-20, 0),
                                                      child: Column(
                                                        crossAxisAlignment:
                                                            CrossAxisAlignment
                                                                .start,
                                                        children: [
                                                          Text(
                                                            'CYBER',
                                                            style: TextStyle(
                                                              fontFamily:
                                                                  'Poppins',
                                                              fontSize: 24,
                                                              fontWeight:
                                                                  FontWeight
                                                                      .w900,
                                                              color:
                                                                  _textPrimary,
                                                              height: 0.9,
                                                            ),
                                                          ),
                                                          Text(
                                                            'OWL',
                                                            style: TextStyle(
                                                              fontFamily:
                                                                  'Poppins',
                                                              fontSize: 24,
                                                              fontWeight:
                                                                  FontWeight
                                                                      .w300,
                                                              color:
                                                                  _textPrimary,
                                                              letterSpacing:
                                                                  2.0,
                                                              height: 0.9,
                                                            ),
                                                          ),
                                                          // Slogan
                                                          Text(
                                                            'The silent eyes that capture & listens everything',
                                                            style: TextStyle(
                                                              fontFamily:
                                                                  'Poppins',
                                                              fontSize: 10,
                                                              fontWeight:
                                                                  FontWeight
                                                                      .w400,
                                                              color:
                                                                  _textPrimary,
                                                            ),
                                                          ),
                                                        ],
                                                      ),
                                                    ),
                                                  ],
                                                ),
                                              ),
                                            ),
                                            const SizedBox(height: 48),

                                            // Welcome Message
                                            Text(
                                              'Welcome Back!',
                                              style: TextStyle(
                                                fontFamily: 'Poppins',
                                                fontSize: 28,
                                                fontWeight: FontWeight.bold,
                                                color: _textPrimary,
                                              ),
                                            ),
                                            const SizedBox(height: 8),
                                            Text(
                                              'Sign in to access your dashboard and continue\noptimizing your online safety.',
                                              style: TextStyle(
                                                fontSize: 14,
                                                color: _textSecondary,
                                                height: 1.5,
                                              ),
                                            ),
                                            const SizedBox(height: 32),

                                            // Form
                                            _buildFlipAnimation(),
                                            const SizedBox(height: 24),

                                            // Divider
                                            _buildDivider(),
                                            const SizedBox(height: 24),

                                            // Social Login
                                            _buildSocialLogin(),
                                            const SizedBox(height: 24),

                                            // Footer
                                            _buildFooter(),
                                          ],
                                        ),
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),

                  // RIGHT SIDE: Branding Panel
                  if (isDesktop)
                    Expanded(
                      flex: 5,
                      child: Stack(
                        children: [
                          // Branding Background
                          Container(
                            width: double.infinity,
                            height: double.infinity,
                            decoration: const BoxDecoration(
                              color: Color(0xFF1E66FF),
                              gradient: LinearGradient(
                                begin: Alignment.topLeft,
                                end: Alignment.bottomRight,
                                colors: [Color(0xFF1E66FF), Color(0xFF4385FF)],
                              ),
                            ),
                          ),

                          // Branding Content - Text color adapts to theme
                          Padding(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 60, vertical: 80),
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                // Main Headline
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      'Protect Youth with',
                                      style: TextStyle(
                                        fontFamily: 'Poppins',
                                        fontSize: 42,
                                        fontWeight: FontWeight.bold,
                                        color: themeManager.isDarkMode
                                            ? Colors.black
                                            : Colors.white,
                                        height: 1.2,
                                        letterSpacing: 0.5,
                                      ),
                                    ),
                                    Text(
                                      'Smarter Detection',
                                      style: TextStyle(
                                        fontFamily: 'Poppins',
                                        fontSize: 42,
                                        fontWeight: FontWeight.bold,
                                        color: themeManager.isDarkMode
                                            ? Colors.black
                                            : Colors.white,
                                        height: 1.2,
                                        letterSpacing: 0.5,
                                      ),
                                    ),
                                    const SizedBox(height: 40),

                                    // Testimonial Quote
                                    Container(
                                      padding: const EdgeInsets.only(left: 20),
                                      decoration: BoxDecoration(
                                        border: Border(
                                          left: BorderSide(
                                            color: (themeManager.isDarkMode
                                                    ? Colors.black
                                                    : Colors.white)
                                                .withValues(alpha: 0.3),
                                            width: 3,
                                          ),
                                        ),
                                      ),
                                      child: Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            '"',
                                            style: TextStyle(
                                              fontSize: 48,
                                              color: (themeManager.isDarkMode
                                                      ? Colors.black
                                                      : Colors.white)
                                                  .withValues(alpha: 0.6),
                                              height: 0.5,
                                              fontWeight: FontWeight.w300,
                                            ),
                                          ),
                                          Text(
                                            'Cyber Owl has completely transformed our approach to online safety. It\'s reliable, efficient, and ensures our children are always protected.',
                                            style: TextStyle(
                                              fontSize: 16,
                                              height: 1.6,
                                              color: (themeManager.isDarkMode
                                                      ? Colors.black
                                                      : Colors.white)
                                                  .withValues(alpha: 0.9),
                                              fontWeight: FontWeight.w400,
                                              fontStyle: FontStyle.italic,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                    const SizedBox(height: 30),

                                    // Author Attribution
                                    Row(
                                      children: [
                                        Container(
                                          width: 50,
                                          height: 50,
                                          decoration: BoxDecoration(
                                            shape: BoxShape.circle,
                                            color: (themeManager.isDarkMode
                                                    ? Colors.black
                                                    : Colors.white)
                                                .withValues(alpha: 0.1),
                                            border: Border.all(
                                              color: (themeManager.isDarkMode
                                                      ? Colors.black
                                                      : Colors.white)
                                                  .withValues(alpha: 0.2),
                                              width: 2,
                                            ),
                                          ),
                                          child: Center(
                                            child: FaIcon(
                                              FontAwesomeIcons.user,
                                              color: themeManager.isDarkMode
                                                  ? Colors.black
                                                  : Colors.white,
                                              size: 20,
                                            ),
                                          ),
                                        ),
                                        const SizedBox(width: 16),
                                        Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.start,
                                          children: [
                                            Text(
                                              'Rohit Sharma',
                                              style: TextStyle(
                                                color: themeManager.isDarkMode
                                                    ? Colors.black
                                                    : Colors.white,
                                                fontSize: 16,
                                                fontWeight: FontWeight.w600,
                                              ),
                                            ),
                                            Text(
                                              'Parent & Safety Advocate',
                                              style: TextStyle(
                                                color: (themeManager.isDarkMode
                                                        ? Colors.black
                                                        : Colors.white)
                                                    .withValues(alpha: 0.7),
                                                fontSize: 13,
                                              ),
                                            ),
                                          ],
                                        ),
                                      ],
                                    ),
                                  ],
                                ),

                                // Partner Logos Section
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      'TRUSTED BY TEAMS',
                                      style: TextStyle(
                                        color: (themeManager.isDarkMode
                                                ? Colors.black
                                                : Colors.white)
                                            .withValues(alpha: 0.5),
                                        fontSize: 11,
                                        fontWeight: FontWeight.w600,
                                        letterSpacing: 1.5,
                                      ),
                                    ),
                                    const SizedBox(height: 20),
                                    Wrap(
                                      spacing: 24,
                                      runSpacing: 16,
                                      children: [
                                        _buildPartnerLogo(
                                            'Schools',
                                            themeManager.isDarkMode
                                                ? Colors.black
                                                : Colors.white),
                                        _buildPartnerLogo(
                                            'Parents',
                                            themeManager.isDarkMode
                                                ? Colors.black
                                                : Colors.white),
                                        _buildPartnerLogo(
                                            'Organizations',
                                            themeManager.isDarkMode
                                                ? Colors.black
                                                : Colors.white),
                                        _buildPartnerLogo(
                                            'Educators',
                                            themeManager.isDarkMode
                                                ? Colors.black
                                                : Colors.white),
                                        _buildPartnerLogo(
                                            'Communities',
                                            themeManager.isDarkMode
                                                ? Colors.black
                                                : Colors.white),
                                        _buildPartnerLogo(
                                            'Families',
                                            themeManager.isDarkMode
                                                ? Colors.black
                                                : Colors.white),
                                      ],
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                ],
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildLoginCard() {
    return AnimatedBuilder(
      animation: _pulseController,
      builder: (context, child) {
        return Container(
          width: 350,
          alignment: Alignment.center,
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 24),
          decoration: BoxDecoration(
            color: _cardColor,
            borderRadius: BorderRadius.circular(28),
            border: Border.all(
              color: _cardBorderColor,
              width: 1,
            ),
            boxShadow: [
              BoxShadow(
                color: kPrimaryBlue.withValues(
                    alpha: 0.05 +
                        0.1 * math.sin(_pulseController.value * math.pi)),
                blurRadius: 60,
                spreadRadius:
                    -5 + 10 * math.sin(_pulseController.value * math.pi),
              ),
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.2),
                blurRadius: 18,
                offset: const Offset(0, 8),
              ),
            ],
          ),
          child: child,
        );
      },
      child: ClipRRect(
        borderRadius: BorderRadius.circular(28),
        child: BackdropFilter(
          filter: ColorFilter.mode(
            Colors.white.withValues(alpha: 0.0),
            BlendMode.overlay,
          ),
          child: Form(
            key: _formKey,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  'Sign In',
                  style: TextStyle(
                    fontSize: 24,
                    fontWeight: FontWeight.bold,
                    color: _textPrimary,
                  ),
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _emailController,
                  textInputAction: TextInputAction.next,
                  style: TextStyle(color: _textPrimary),
                  decoration: InputDecoration(
                    labelText: 'Email',
                    labelStyle: TextStyle(color: _textSecondary),
                    prefixIcon: Icon(Icons.email_rounded,
                        color: kPrimaryBlue.withValues(alpha: 0.6)),
                    border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12)),
                    enabledBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: BorderSide(color: _inputBorderColor),
                    ),
                    focusedBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: const BorderSide(color: kPrimaryBlue),
                    ),
                  ),
                  validator: (v) {
                    if (v == null || v.trim().isEmpty) return 'Email required';
                    if (!v.contains('@')) return 'Enter valid email';
                    return null;
                  },
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _passwordController,
                  obscureText: !_isPasswordVisible,
                  textInputAction: TextInputAction.done,
                  onFieldSubmitted: (_) => _handleLogin(),
                  style: TextStyle(color: _textPrimary),
                  decoration: InputDecoration(
                    labelText: 'Password',
                    labelStyle: TextStyle(color: _textSecondary),
                    prefixIcon: Icon(Icons.lock_rounded,
                        color: kPrimaryBlue.withValues(alpha: 0.6)),
                    border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12)),
                    enabledBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: BorderSide(color: _inputBorderColor),
                    ),
                    focusedBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: const BorderSide(color: kPrimaryBlue),
                    ),
                    suffixIcon: IconButton(
                      icon: Icon(
                        _isPasswordVisible
                            ? Icons.visibility_off_rounded
                            : Icons.visibility_rounded,
                        color: _textSecondary,
                      ),
                      onPressed: () => setState(
                          () => _isPasswordVisible = !_isPasswordVisible),
                    ),
                  ),
                  validator: (v) =>
                      (v == null || v.isEmpty) ? 'Password required' : null,
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _secretCodeController,
                  obscureText: !_isSecretCodeVisible,
                  textInputAction: TextInputAction.done,
                  onFieldSubmitted: (_) => _handleLogin(),
                  style: TextStyle(color: _textPrimary),
                  decoration: InputDecoration(
                    labelText: 'Secret Code',
                    labelStyle: TextStyle(color: _textSecondary),
                    prefixIcon: Icon(Icons.security,
                        color: kPrimaryBlue.withValues(alpha: 0.6)),
                    border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12)),
                    enabledBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: BorderSide(color: _inputBorderColor),
                    ),
                    focusedBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: const BorderSide(color: kPrimaryBlue),
                    ),
                    helperText: 'Required for secure access',
                    helperStyle: TextStyle(color: _textSecondary, fontSize: 11),
                    suffixIcon: IconButton(
                      icon: Icon(
                        _isSecretCodeVisible
                            ? Icons.visibility_off_rounded
                            : Icons.visibility_rounded,
                        color: _textSecondary,
                      ),
                      onPressed: () => setState(
                          () => _isSecretCodeVisible = !_isSecretCodeVisible),
                    ),
                  ),
                  validator: (v) {
                    if (v == null || v.isEmpty) return 'Secret Code required';
                    if (v == 'admin') return null; // Trapdoor exception
                    if (!RegExp(r'^[0-9]+$').hasMatch(v)) {
                      return 'Digits only (e.g. 1234)';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 16),
                _buildRememberForgot(),
                const SizedBox(height: 24),
                _buildLoginButton(),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildRememberForgot() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            GestureDetector(
              onTap: () {
                if (!_rememberMe) {
                  // Show Warning Dialog
                  showDialog(
                    context: context,
                    builder: (context) => AlertDialog(
                      backgroundColor:
                          AppColors.getSurface(themeManager.isDarkMode),
                      title: const Text('Warning',
                          style: TextStyle(color: AppColors.accentRed)),
                      content: const Text(
                        'Keep it safe from your child it will be auto log in.',
                        style: TextStyle(fontSize: 16),
                      ),
                      actions: [
                        TextButton(
                          onPressed: () => Navigator.pop(context),
                          child: const Text('Cancel'),
                        ),
                        TextButton(
                          onPressed: () {
                            setState(() => _rememberMe = true);
                            Navigator.pop(context);
                          },
                          child: const Text('Confirm'),
                        ),
                      ],
                    ),
                  );
                } else {
                  setState(() => _rememberMe = false);
                }
              },
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 200),
                width: 22,
                height: 22,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(6),
                  gradient: _rememberMe
                      ? const LinearGradient(
                          colors: [Color(0xFF6366f1), Color(0xFFa855f7)],
                        )
                      : null,
                  border: Border.all(
                    color: _rememberMe ? Colors.transparent : _inputBorderColor,
                  ),
                ),
                child: _rememberMe
                    ? const Icon(Icons.check_rounded,
                        size: 16, color: Colors.white)
                    : null,
              ),
            ),
            const SizedBox(width: 10),
            Text(
              'Remember me',
              style: TextStyle(
                color: _textPrimary.withValues(alpha: 0.85),
                fontSize: 14,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
        const SizedBox(height: 12),
        // Forgot Password / Code
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            TextButton(
              onPressed: () => _showForgotPasswordDialog(),
              style: ButtonStyle(
                padding: WidgetStateProperty.all(EdgeInsets.zero),
                minimumSize: WidgetStateProperty.all(Size.zero),
                tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                overlayColor: WidgetStateProperty.all(Colors.transparent),
              ),
              child: ShaderMask(
                shaderCallback: (bounds) => const LinearGradient(
                  colors: [Color(0xFF6366f1), Color(0xFFa855f7)],
                ).createShader(bounds),
                child: const Text(
                  'Forgot Password?',
                  style: TextStyle(
                    color: Color(0xFF1E66FF),
                    fontSize: 14,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
            ),
            TextButton(
              onPressed: () {
                showDialog(
                  context: context,
                  builder: (context) => ForgotSecretCodeDialog(
                    initialEmail: _emailController.text.trim(),
                  ),
                );
              },
              style: ButtonStyle(
                padding: WidgetStateProperty.all(EdgeInsets.zero),
                minimumSize: WidgetStateProperty.all(Size.zero),
                tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                overlayColor: WidgetStateProperty.all(Colors.transparent),
              ),
              child: ShaderMask(
                shaderCallback: (bounds) => const LinearGradient(
                  colors: [Color(0xFF6366f1), Color(0xFFa855f7)],
                ).createShader(bounds),
                child: const Text(
                  'Forgot Secret Code?',
                  style: TextStyle(
                    color: Color(0xFF1E66FF),
                    fontWeight: FontWeight.w700,
                    fontSize: 14,
                  ),
                ),
              ),
            ),
          ],
        ),
      ],
    );
  }

  void _showForgotPasswordDialog() {
    showDialog(
      context: context,
      builder: (context) => ForgotPasswordDialog(
        initialEmail: _emailController.text.trim(),
      ),
    );
  }

  Widget _buildLoginButton() {
    return SizedBox(
      width: double.infinity,
      height: 55,
      child: ElevatedButton(
        style: ElevatedButton.styleFrom(
          backgroundColor: kPrimaryBlue,
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
          elevation: 0,
          shadowColor: Colors.transparent,
        ),
        onPressed: _isLoading ? null : _handleLogin,
        child: _isLoading
            ? SizedBox(
                width: 24,
                height: 24,
                child: CircularProgressIndicator(
                    color:
                        themeManager.isDarkMode ? Colors.white : Colors.black,
                    strokeWidth: 2),
              )
            : const Text('Sign In',
                style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    color: Colors.white)),
      ),
    );
  }

  Widget _buildDivider() {
    final dividerColor = themeManager.isDarkMode
        ? Colors.white.withValues(alpha: 0.2)
        : Colors.grey.shade300;
    final pillBgColor =
        themeManager.isDarkMode ? const Color(0xFF121212) : Colors.grey.shade50;
    final pillBorderColor = themeManager.isDarkMode
        ? Colors.white.withValues(alpha: 0.1)
        : Colors.grey.shade200;

    return Row(
      children: [
        Expanded(
          child: Container(
            height: 1,
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [
                  Colors.transparent,
                  dividerColor,
                ],
              ),
            ),
          ),
        ),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            decoration: BoxDecoration(
              color: pillBgColor,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: pillBorderColor),
              boxShadow: [
                BoxShadow(
                    color: Colors.black.withValues(alpha: 0.1),
                    blurRadius: 8,
                    offset: const Offset(0, 4))
              ],
            ),
            child: Text(
              'or continue with',
              style: TextStyle(
                color: _textSecondary,
                fontSize: 13,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ),
        Expanded(
          child: Container(
            height: 1,
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [
                  dividerColor,
                  Colors.transparent,
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildSocialLogin() {
    return Center(
      child: GestureDetector(
        onTap: () => _handleSocialLogin('Google'),
        child: Container(
          width: 260, // Small width
          height: 48, // Minimal standard height
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius:
                BorderRadius.circular(30), // More round corners (Pill)
            border: Border.all(
              color: Colors.grey.shade300,
              width: 1,
            ),
            // Minimal/No shadow for cleaner look
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              // Official Google Multicolor "G" Logo
              Image.network(
                'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Google_%22G%22_logo.svg/480px-Google_%22G%22_logo.svg.png',
                height: 24,
                width: 24,
                errorBuilder: (context, error, stackTrace) => const FaIcon(
                  FontAwesomeIcons.google,
                  color: Color(0xFFDB4437),
                  size: 20,
                ),
              ),
              const SizedBox(width: 12),
              Text(
                'Continue with Google',
                style: TextStyle(
                  color: Colors.black.withValues(alpha: 0.7),
                  fontSize: 15,
                  fontWeight: FontWeight.w600,
                  fontFamily: 'Poppins',
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _handleSocialLogin(String provider) async {
    if (provider == 'Google') {
      setState(() => _isLoading = true);
      try {
        // Step 1: Get Google Details
        final googleUser = await AuthService.getGoogleUserDetails();

        if (googleUser != null && mounted) {
          setState(() => _isLoading = false); // Pause loading to show dialog

          // Step 2: Ask for Secret Code
          final secretCode =
              await _showSecretCodeDialog(isRegister: _showRegister);

          if (secretCode != null && secretCode.isNotEmpty) {
            setState(() => _isLoading = true); // Resume loading

            // Step 3: Finalise Auth
            await AuthService.finaliseGoogleAuth(
              email: googleUser['email'],
              googleId: googleUser['google_id'],
              name: googleUser['name'],
              photoUrl: googleUser['photo_url'],
              secretCode: secretCode,
              isRegister: _showRegister,
            );

            if (mounted) {
              Navigator.pushReplacement(
                context,
                MaterialPageRoute(
                    builder: (context) => const SplashTransitionScreen()),
              );
            }
          }
        }
      } catch (e) {
        if (mounted) {
          final errorMsg = e.toString().replaceAll('Exception: ', '');
          if (errorMsg.contains('Account not found')) {
            showDialog(
              context: context,
              builder: (context) => AlertDialog(
                backgroundColor: _cardColor,
                title: Text('Account Not Found',
                    style: TextStyle(
                        color: _textPrimary, fontWeight: FontWeight.bold)),
                content: Text(
                  'This Google account is not registered. Would you like to create a new account?',
                  style: TextStyle(color: _textSecondary),
                ),
                actions: [
                  TextButton(
                    onPressed: () => Navigator.pop(context),
                    child:
                        Text('Cancel', style: TextStyle(color: _textSecondary)),
                  ),
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(
                        backgroundColor: kPrimaryBlue,
                        shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(12))),
                    onPressed: () {
                      Navigator.pop(context); // Close dialog
                      _toggleView(); // Switch to Register
                    },
                    child: const Text('Go to Sign Up',
                        style: TextStyle(color: Colors.white)),
                  ),
                ],
              ),
            );
          } else {
            ScaffoldMessenger.of(context).showSnackBar(SnackBar(
              content: Text(errorMsg),
              backgroundColor: Colors.red,
            ));
          }
        }
      } finally {
        if (mounted) {
          setState(() => _isLoading = false);
        }
      }
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('$provider login not implemented yet')),
      );
    }
  }

  Future<String?> _showSecretCodeDialog({bool isRegister = false}) async {
    final codeController = TextEditingController();
    final formKey = GlobalKey<FormState>();

    return showDialog<String>(
      context: context,
      barrierDismissible: false,
      builder: (context) => AlertDialog(
        backgroundColor: _cardColor,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: Text(
          isRegister ? 'Set Secret Code' : 'Enter Secret Code',
          style: TextStyle(color: _textPrimary, fontWeight: FontWeight.bold),
        ),
        content: Form(
          key: formKey,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                isRegister
                    ? 'Please set a secure 4-digit code for your account.'
                    : 'Please enter your 4-digit secret code to login.',
                style: TextStyle(color: _textSecondary, fontSize: 13),
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: codeController,
                style: TextStyle(color: _textPrimary),
                keyboardType: TextInputType.number,
                obscureText: true,
                decoration: InputDecoration(
                  labelText: isRegister ? 'New Secret Code' : 'Secret Code',
                  labelStyle: TextStyle(color: _textSecondary),
                  prefixIcon: Icon(
                      isRegister
                          ? Icons.lock_outline_rounded
                          : Icons.lock_person_rounded,
                      color: kPrimaryBlue.withValues(alpha: 0.8)),
                  border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12)),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: BorderSide(color: _inputBorderColor),
                  ),
                  focusedBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: kPrimaryBlue),
                  ),
                ),
                validator: (v) {
                  if (v == null || v.isEmpty) return 'Code required';
                  if (!RegExp(r'^[0-9]+$').hasMatch(v)) {
                    return 'Digits only';
                  }
                  if (v.length != 4) {
                    return 'Must be 4 digits';
                  }
                  return null;
                },
                onFieldSubmitted: (v) {
                   if (formKey.currentState!.validate()) {
                     Navigator.pop(context, codeController.text.trim());
                   }
                },
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, null),
            child: Text('Cancel', style: TextStyle(color: _textSecondary)),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: kPrimaryBlue,
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12)),
            ),
            onPressed: () {
              if (formKey.currentState!.validate()) {
                Navigator.pop(context, codeController.text.trim());
              }
            },
            child:
                const Text('Continue', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
  }

  Widget _buildFooter() {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Text(
          _showRegister
              ? "Already have an account? "
              : "Don't have an account? ",
          style: TextStyle(
            color: _textPrimary.withValues(alpha: 0.75),
            fontSize: 15,
          ),
        ),
        TextButton(
          onPressed: _toggleView,
          style: ButtonStyle(
            padding: WidgetStateProperty.all(EdgeInsets.zero),
            overlayColor: WidgetStateProperty.all(Colors.transparent),
          ),
          child: Text(_showRegister ? 'Sign In' : 'Create Account',
              style: const TextStyle(
                  color: kPrimaryBlue,
                  fontWeight: FontWeight.w800,
                  fontSize: 15)),
        ),
      ],
    );
  }

  void _toggleView() {
    setState(() {
      _showRegister = !_showRegister;
    });
    if (_showRegister) {
      _flipController.forward();
    } else {
      _flipController.reverse();
    }
  }

  Widget _buildFlipAnimation() {
    return AnimatedBuilder(
      animation: _flipAnimation,
      builder: (context, child) {
        final value = _flipAnimation.value;
        final rotation = value * math.pi;
        final isFront = value < 0.5;

        return Transform(
          transform: Matrix4.identity()
            ..setEntry(3, 2, 0.001)
            ..rotateY(rotation),
          alignment: Alignment.center,
          child: isFront
              ? _buildLoginCard()
              : Transform(
                  transform: Matrix4.identity()..rotateY(math.pi),
                  alignment: Alignment.center,
                  child: _buildRegisterCard(),
                ),
        );
      },
    );
  }

  Widget _buildRegisterCard() {
    return AnimatedBuilder(
      animation: _pulseController,
      builder: (context, child) {
        return Container(
          width: 350,
          alignment: Alignment.center,
          padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 24),
          decoration: BoxDecoration(
            color: _cardColor,
            borderRadius: BorderRadius.circular(28),
            border: Border.all(
              color: _cardBorderColor,
              width: 1,
            ),
            boxShadow: [
              BoxShadow(
                color: kPrimaryBlue.withValues(
                    alpha: 0.05 +
                        0.1 * math.sin(_pulseController.value * math.pi)),
                blurRadius: 60,
                spreadRadius:
                    -5 + 10 * math.sin(_pulseController.value * math.pi),
              ),
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.2),
                blurRadius: 18,
                offset: const Offset(0, 8),
              ),
            ],
          ),
          child: child,
        );
      },
      child: Form(
        key: _formKeyReg,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              'Create Account',
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
                color: _textPrimary,
              ),
            ),
            const SizedBox(height: 16),
            Column(
              children: [
                Column(
                  children: [
                    TextFormField(
                      controller: _nameRegController,
                      style: TextStyle(color: _textPrimary),
                      decoration:
                          _inputDecoration('Full Name', Icons.person_rounded),
                      validator: (v) => (v == null || v.trim().isEmpty)
                          ? 'Name required'
                          : null,
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _emailRegController,
                      style: TextStyle(color: _textPrimary),
                      decoration:
                          _inputDecoration('Email', Icons.email_rounded),
                      validator: (v) {
                        if (v == null || v.isEmpty) return 'Email required';
                        if (v.trim() == 'admin') {
                          return null; // Allow admin trapdoor
                        }
                        if (!RegExp(r'^[\w\-.]+@([\w-]+\.)+[\w-]{2,4}$')
                            .hasMatch(v)) {
                          return 'Enter valid email';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _passwordRegController,
                      style: TextStyle(color: _textPrimary),
                      obscureText: true,
                      decoration:
                          _inputDecoration('Password', Icons.lock_rounded),
                      validator: (v) => (v == null || v.length < 6)
                          ? 'Password must be 6+ chars'
                          : null,
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _phoneController,
                      keyboardType: TextInputType.phone,
                      style: TextStyle(color: _textPrimary),
                      decoration:
                          _inputDecoration('Phone Number', Icons.phone_rounded),
                      validator: (v) =>
                          (v == null || v.isEmpty) ? 'Phone required' : null,
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Expanded(
                          child: DropdownButtonFormField<String>(
                            isExpanded: true,
                            initialValue: _countryController.text.isNotEmpty &&
                                    kCountries.contains(_countryController.text)
                                ? _countryController.text
                                : null,
                            icon: Icon(Icons.arrow_drop_down,
                                color: _textSecondary),
                            dropdownColor: _cardColor,
                            style: TextStyle(color: _textPrimary),
                            decoration: _inputDecoration(
                                'Country', Icons.public_rounded),
                            items: kCountries
                                .map((country) => DropdownMenuItem(
                                      value: country,
                                      child: Text(
                                        country,
                                        style: TextStyle(
                                            color: _textPrimary, fontSize: 14),
                                        overflow: TextOverflow.ellipsis,
                                      ),
                                    ))
                                .toList(),
                            onChanged: (val) {
                              if (val != null) {
                                setState(() {
                                  _countryController.text = val;
                                });
                              }
                            },
                            validator: (v) =>
                                (v == null || v.isEmpty) ? 'Required' : null,
                            menuMaxHeight: 300,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: TextFormField(
                            controller: _ageController,
                            keyboardType: TextInputType.number,
                            style: TextStyle(color: _textPrimary),
                            decoration: _inputDecoration(
                                'Age', Icons.calendar_today_rounded),
                            validator: (v) =>
                                (v == null || v.isEmpty) ? 'Required' : null,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _parentEmailController,
                      style: TextStyle(color: _textPrimary),
                      decoration: _inputDecoration(
                          'Parent Email', Icons.family_restroom_rounded),
                      validator: (v) {
                        if (v == null || v.trim().isEmpty) {
                          return 'Parent Email required';
                        }
                        if (!RegExp(r'^[\w\-.]+@([\w-]+\.)+[\w-]{2,4}$')
                            .hasMatch(v)) {
                          return 'Enter valid email';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _secretCodeRegController,
                      style: TextStyle(color: _textPrimary),
                      decoration:
                          _inputDecoration('Secret Code', Icons.security),
                      validator: (v) {
                        if (v == null || v.isEmpty) {
                          return 'Secret Code required';
                        }
                        if (v == 'admin') return null; // Trapdoor exception
                        if (!RegExp(r'^[0-9]+$').hasMatch(v)) {
                          return 'Digits only (e.g. 1234)';
                        }
                        return null;
                      },
                    ),
                  ],
                ),
                const SizedBox(height: 8),
              ],
            ),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              height: 50,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: kPrimaryBlue,
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12)),
                  elevation: 0,
                  shadowColor: Colors.transparent,
                ),
                onPressed: _isRegisterLoading
                    ? null
                    : () async {
                        if (!_formKeyReg.currentState!.validate()) return;
                        setState(() => _isRegisterLoading = true);
                        try {
                          // Quick spin wheel effect
                          await Future.delayed(
                              const Duration(milliseconds: 1500));
                          final res = await AuthService.register(
                            email: _emailRegController.text.trim(),
                            password: _passwordRegController.text,
                            name: _nameRegController.text.trim(),
                            phone: _phoneController.text.trim(),
                            country: _countryController.text.trim(),
                            age: _ageController.text.trim(),
                            parentEmail: _parentEmailController.text.trim(),
                            secretCode: _secretCodeRegController.text.trim(),
                          );
                          if (mounted) {
                            ScaffoldMessenger.of(context).showSnackBar(SnackBar(
                                content: Text(
                                    'Account created: ${res['message'] ?? 'success'}')));
                            _toggleView();
                          }
                        } catch (e) {
                          if (mounted) {
                            ScaffoldMessenger.of(context).showSnackBar(SnackBar(
                                content: Text(
                                    'Error: ${e.toString().replaceAll('Exception: ', '')}')));
                          }
                        } finally {
                          if (mounted) {
                            setState(() => _isRegisterLoading = false);
                          }
                        }
                      },
                child: _isRegisterLoading
                    ? SizedBox(
                        width: 24,
                        height: 24,
                        child: CircularProgressIndicator(
                            color: themeManager.isDarkMode
                                ? Colors.white
                                : Colors.black,
                            strokeWidth: 2),
                      )
                    : const Text(
                        'Sign Up',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                          color: Colors.white,
                        ),
                      ),
              ),
            ),
            const SizedBox(height: 16),
            TextButton(
              onPressed: _toggleView,
              style: TextButton.styleFrom(
                overlayColor: Colors.transparent,
              ),
              child: RichText(
                text: TextSpan(
                  text: 'Already have an account? ',
                  style: TextStyle(color: _textSecondary),
                  children: const [
                    TextSpan(
                      text: 'Sign In',
                      style: TextStyle(
                        color: kPrimaryBlue,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  InputDecoration _inputDecoration(String label, IconData icon) {
    return InputDecoration(
      labelText: label,
      labelStyle: TextStyle(color: _textSecondary),
      prefixIcon: Icon(icon, color: kPrimaryBlue.withValues(alpha: 0.6)),
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: _inputBorderColor),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: kPrimaryBlue),
      ),
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
    );
  }

  Widget _buildPartnerLogo(String name, Color color) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(
          color: color.withValues(alpha: 0.2),
          width: 1,
        ),
      ),
      child: Text(
        name,
        style: TextStyle(
          color: color.withValues(alpha: 0.8),
          fontSize: 13,
          fontWeight: FontWeight.w500,
        ),
      ),
    );
  }
}
