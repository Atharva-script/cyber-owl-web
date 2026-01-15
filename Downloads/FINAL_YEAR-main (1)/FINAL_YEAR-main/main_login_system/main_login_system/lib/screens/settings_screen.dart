import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../theme/app_colors.dart';
import '../theme/app_text_styles.dart';
import '../theme/theme_manager.dart';
import '../services/abuse_detection_service.dart';
import '../services/auth_service.dart';
import '../widgets/top_bar.dart';
import '../widgets/forgot_code_dialog.dart';

class SettingsScreen extends StatefulWidget {
  final bool isExpanded;
  final Function(int)? onNavigate;
  const SettingsScreen({super.key, this.isExpanded = false, this.onNavigate});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  final _receiverEmailController = TextEditingController();
  final _detectionService = AbuseDetectionService();

  bool _isEmailConfigured = false;
  bool _isSaving = false;
  bool _isServerOnline = false;
  bool _checkingServer = true;

  @override
  void initState() {
    super.initState();
    _loadEmailConfig();
  }

  Future<void> _loadEmailConfig() async {
    final prefs = await SharedPreferences.getInstance();

    // Check server status in parallel
    _checkServerStatus();

    String storedEmail = prefs.getString('alert_email_to') ?? '';

    // Always attempt to fetch the current user's email to ensure the UI matches the logged-in user
    try {
      final token = await AuthService.getToken();
      if (token != null) {
        final userMap = await AuthService.getCurrentUser(token);
        print('DEBUG: Settings UserMap: $userMap'); // Debug log

        if (userMap != null) {
          if (userMap['email'] != null) {
            // Case 1: Unwrapped user object
            storedEmail = userMap['email'];
          } else if (userMap['user'] != null &&
              userMap['user'] is Map &&
              userMap['user']['email'] != null) {
            // Case 2: Nested user object
            storedEmail = userMap['user']['email'];
          }
        }
      }
    } catch (e) {
      print('Error fetching current user email: $e');
    }

    if (mounted) {
      setState(() {
        _receiverEmailController.text = storedEmail;
        _isEmailConfigured = _receiverEmailController.text.isNotEmpty;

        // Load Offline Mode state
        bool offline = prefs.getBool('is_offline_mode') ?? false;
        AbuseDetectionService.isOfflineMode = offline;
        AuthService.isOfflineMode = offline;
        if (offline) {
          _isServerOnline = true; // Mock online
          _checkingServer = false;
        }
      });
    }
  }

  Future<void> _checkServerStatus() async {
    final isOnline = await _detectionService.checkHealth();
    if (mounted) {
      setState(() {
        _isServerOnline = isOnline;
        _checkingServer = false;
      });
    }
  }

  Future<void> _saveEmailConfig() async {
    if (_receiverEmailController.text.isEmpty) {
      _showSnackBar('Please enter a receiver email',
          isError: true, icon: Icons.warning_amber_rounded);
      return;
    }

    setState(() => _isSaving = true);

    try {
      // Save to SharedPreferences
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(
          'alert_email_to', _receiverEmailController.text.trim());

      // Update email config in Python backend
      final success = await _detectionService.updateEmailConfig(
        receiverEmail: _receiverEmailController.text.trim(),
      );

      setState(() {
        _isEmailConfigured = true;
        _isSaving = false;
      });

      if (success) {
        _showSnackBar(
          'Email configuration updated successfully! Alerts will be sent to ${_receiverEmailController.text.trim()}',
          icon: Icons.check_circle_outline,
        );
      } else {
        _showSnackBar(
          'Settings saved locally. Python API may be offline.',
          isError: false,
          icon: Icons.warning_amber_rounded,
        );
      }
    } catch (e) {
      setState(() => _isSaving = false);
      _showSnackBar('Failed to save configuration',
          isError: true, icon: Icons.error_outline);
    }
  }

  void _showSnackBar(String message, {bool isError = false, IconData? icon}) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Row(
          children: [
            if (icon != null) ...[
              Icon(icon, color: Colors.white, size: 24),
              const SizedBox(width: 12),
            ],
            Expanded(child: Text(message)),
          ],
        ),
        backgroundColor: isError ? Colors.red : Colors.green,
        behavior: SnackBarBehavior.floating,
        margin: const EdgeInsets.all(16),
        duration: const Duration(seconds: 4),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: themeManager,
      builder: (context, _) {
        final isDark = themeManager.isDarkMode;
        final textColor = AppColors.getTextPrimary(isDark);
        final secondaryTextColor = AppColors.getTextSecondary(isDark);
        final surfaceColor = AppColors.getSurface(isDark);
        final dividerColor = AppColors.getDivider(isDark);

        return Scaffold(
          backgroundColor: AppColors.getBackground(isDark),
          body: Column(
            children: [
              TopBar(
                isExpanded: widget.isExpanded,
                onProfileTap: () {
                  widget.onNavigate?.call(4);
                },
                onRefresh: () {
                  _loadEmailConfig();
                },
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.all(32),
                  child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header
              Text(
                'Settings',
                style: AppTextStyles.h1.copyWith(color: textColor),
              ),
              const SizedBox(height: 8),
              Text(
                'Customize your Cyber Owl experience',
                style: AppTextStyles.body.copyWith(color: secondaryTextColor),
              ),
              const SizedBox(height: 32),

              // Email Alerts Configuration
              Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: surfaceColor,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: dividerColor),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withValues(alpha: 0.1),
                      blurRadius: 10,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: AppColors.accentRed.withValues(alpha: 0.1),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: const Icon(
                            Icons.email_outlined,
                            color: AppColors.accentRed,
                            size: 24,
                          ),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Email Alert Configuration',
                                style:
                                    AppTextStyles.h3.copyWith(color: textColor),
                              ),
                              if (_isEmailConfigured)
                                const Row(
                                  children: [
                                    Icon(Icons.check_circle,
                                        color: Colors.green, size: 16),
                                    SizedBox(width: 4),
                                    Text(
                                      'Configured',
                                      style: TextStyle(
                                          color: Colors.green, fontSize: 12),
                                    ),
                                  ],
                                ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    Text(
                      'Configure email to receive alerts when 2+ abuse instances are detected',
                      style: AppTextStyles.body
                          .copyWith(color: secondaryTextColor),
                    ),
                    const SizedBox(height: 24),

                    // Sender Email Input
                    // Receiver Email Input

                    // Receiver Email Input
                    TextField(
                      controller: _receiverEmailController,
                      style: TextStyle(color: textColor),
                      keyboardType: TextInputType.emailAddress,
                      decoration: InputDecoration(
                        labelText: 'Receiver Email (Who Gets Alerts)',
                        labelStyle: TextStyle(color: secondaryTextColor),
                        hintText: 'alerts@example.com',
                        hintStyle: TextStyle(
                            color: secondaryTextColor.withValues(alpha: 0.5)),
                        prefixIcon: const Icon(Icons.person,
                            color: AppColors.accentRed),
                        filled: true,
                        fillColor: isDark
                            ? Colors.white.withValues(alpha: 0.05)
                            : Colors.grey.withValues(alpha: 0.1),
                        enabledBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                          borderSide: BorderSide(color: dividerColor),
                        ),
                        focusedBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                          borderSide: const BorderSide(
                              color: AppColors.accentRed, width: 2),
                        ),
                      ),
                    ),

                    const SizedBox(height: 16),

                    // Save Button
                    if (!_isServerOnline && !_checkingServer)
                      Container(
                        margin: const EdgeInsets.only(bottom: 12),
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: Colors.orange.withValues(alpha: 0.1),
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(
                              color: Colors.orange.withValues(alpha: 0.3)),
                        ),
                        child: Row(
                          children: [
                            const Icon(Icons.warning_amber_rounded,
                                color: Colors.orange, size: 20),
                            const SizedBox(width: 12),
                            Expanded(
                                child: Text(
                                  'Server is offline or unreachable. Please check your .env file and ensure the API server is running.',
                                  style: TextStyle(
                                    color: isDark
                                        ? Colors.orange[200]
                                        : Colors.orange[800],
                                  fontSize: 12,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton.icon(
                        onPressed: (_isSaving || !_isServerOnline)
                            ? null
                            : _saveEmailConfig,
                        icon: _isSaving
                            ? const SizedBox(
                                width: 20,
                                height: 20,
                                child: CircularProgressIndicator(
                                  strokeWidth: 2,
                                  valueColor: AlwaysStoppedAnimation<Color>(
                                      Colors.white),
                                ),
                              )
                            : const Icon(Icons.save),
                        label: Text(_isSaving
                            ? 'Saving...'
                            : 'Save Email Configuration'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.accentRed,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 16),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(12),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 24),

              const SizedBox(height: 24),

              // Security Settings Card
              Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: surfaceColor,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: dividerColor),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withValues(alpha: 0.1),
                      blurRadius: 10,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: AppColors.primary.withValues(alpha: 0.1),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: const Icon(
                            Icons.security,
                            color: AppColors.primary,
                            size: 24,
                          ),
                        ),
                        const SizedBox(width: 16),
                        Text(
                          'Security',
                          style: AppTextStyles.h3.copyWith(color: textColor),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    ListTile(
                      contentPadding: EdgeInsets.zero,
                      leading: Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: isDark
                              ? Colors.white.withValues(alpha: 0.05)
                              : Colors.grey.withValues(alpha: 0.1),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child:
                            Icon(Icons.lock_reset, color: secondaryTextColor),
                      ),
                      title: Text(
                        'Change Secret Code',
                        style: TextStyle(
                            color: textColor, fontWeight: FontWeight.w600),
                      ),
                      subtitle: Text(
                        'Update the code used for secure access',
                        style: TextStyle(color: secondaryTextColor),
                      ),
                      trailing: Icon(Icons.arrow_forward_ios,
                          size: 16, color: secondaryTextColor),
                      onTap: () => _showChangeSecretCodeDialog(),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 24),

              // Theme Settings Card
              Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: surfaceColor,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: dividerColor),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withValues(alpha: 0.1),
                      blurRadius: 10,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color:
                                AppColors.accentPurple.withValues(alpha: 0.1),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: const Icon(
                            Icons.palette_outlined,
                            color: AppColors.accentPurple,
                            size: 24,
                          ),
                        ),
                        const SizedBox(width: 16),
                        Text(
                          'Appearance',
                          style: AppTextStyles.h3.copyWith(color: textColor),
                        ),
                      ],
                    ),
                    const SizedBox(height: 24),

                    // Theme Toggle
                    _buildSettingRow(
                      icon: isDark ? Icons.dark_mode : Icons.light_mode,
                      iconColor:
                          isDark ? AppColors.accentAmber : AppColors.accentBlue,
                      title: 'Dark Mode',
                      subtitle: isDark
                          ? 'Currently using dark theme'
                          : 'Currently using light theme',
                      textColor: textColor,
                      secondaryTextColor: secondaryTextColor,
                      trailing: Switch.adaptive(
                        value: isDark,
                        onChanged: (value) async {
                          await themeManager.toggleTheme();
                          setState(() {});
                        },
                        activeTrackColor: AppColors.accentBlue,
                        activeThumbColor: Colors.white,
                        inactiveThumbColor: Colors.grey.shade400,
                        inactiveTrackColor: Colors.grey.shade300,
                      ),
                    ),

                    Divider(color: dividerColor, height: 32),

                    // Quick Theme Buttons
                    Text(
                      'Quick Theme Selection',
                      style: AppTextStyles.body.copyWith(
                        color: secondaryTextColor,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        _buildThemeButton(
                          icon: Icons.light_mode,
                          label: 'Light',
                          isSelected: !isDark,
                          onTap: () async {
                            await themeManager.setTheme('light');
                            setState(() {});
                          },
                          textColor: textColor,
                        ),
                        const SizedBox(width: 16),
                        _buildThemeButton(
                          icon: Icons.dark_mode,
                          label: 'Dark',
                          isSelected: isDark,
                          onTap: () async {
                            await themeManager.setTheme('dark');
                            setState(() {});
                          },
                          textColor: textColor,
                        ),
                      ],
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 24),

              // Developer Options Removed for Security
            ],
          ),
        ),
      ),
    ],
  ),
);
},
);
}

  Widget _buildSettingRow({
    required IconData icon,
    required Color iconColor,
    required String title,
    required String subtitle,
    required Color textColor,
    required Color secondaryTextColor,
    required Widget trailing,
  }) {
    return Row(
      children: [
        Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(
            color: iconColor.withValues(alpha: 0.1),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Icon(icon, color: iconColor, size: 20),
        ),
        const SizedBox(width: 16),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: TextStyle(
                  color: textColor,
                  fontWeight: FontWeight.w600,
                  fontSize: 16,
                ),
              ),
              Text(
                subtitle,
                style: TextStyle(
                  color: secondaryTextColor,
                  fontSize: 13,
                ),
              ),
            ],
          ),
        ),
        trailing,
      ],
    );
  }

  Widget _buildThemeButton({
    required IconData icon,
    required String label,
    required bool isSelected,
    required VoidCallback onTap,
    required Color textColor,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
        decoration: BoxDecoration(
          color: isSelected
              ? AppColors.accentBlue.withValues(alpha: 0.1)
              : Colors.transparent,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: isSelected ? AppColors.accentBlue : Colors.grey.shade400,
            width: isSelected ? 2 : 1,
          ),
        ),
        child: Row(
          children: [
            Icon(
              icon,
              color: isSelected ? AppColors.accentBlue : textColor,
              size: 20,
            ),
            const SizedBox(width: 8),
            Text(
              label,
              style: TextStyle(
                color: isSelected ? AppColors.accentBlue : textColor,
                fontWeight: isSelected ? FontWeight.w600 : FontWeight.normal,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _showChangeSecretCodeDialog() async {
    setState(() => _isSaving = true);

    try {
      // 1. Get current user info to find email
      final token = await AuthService.getToken();

      if (token == null) {
        throw Exception('Not authenticated');
      }

      final userMap = await AuthService.getCurrentUser(token);
      
      String? email;
      if (userMap['email'] != null) {
        email = userMap['email'];
      } else if (userMap['user'] != null && userMap['user']['email'] != null) {
        email = userMap['user']['email'];
      }

      if (email == null) {
        throw Exception('Could not retrieve user email');
      }

      // 2. Request OTP
      await AuthService.requestSecretCodeReset(email);

      setState(() => _isSaving = false);

      if (!mounted) return;

      // 3. Show Dialog starting at OTP step
      await showDialog(
        context: context,
        builder: (context) => ForgotSecretCodeDialog(
          initialEmail: email,
          startAtOtp: true,
        ),
      );
    } catch (e) {
      setState(() => _isSaving = false);
      _showSnackBar(e.toString().replaceAll('Exception: ', ''),
          isError: true, icon: Icons.error_outline);
    }
  }

  @override
  void dispose() {
    _receiverEmailController.dispose();
    _detectionService.dispose();
    super.dispose();
  }
}
