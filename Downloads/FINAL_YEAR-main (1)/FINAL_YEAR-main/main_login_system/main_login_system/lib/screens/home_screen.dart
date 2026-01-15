import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../theme/app_colors.dart';
import '../theme/app_text_styles.dart';
import '../theme/theme_manager.dart';
import '../widgets/sidebar.dart';
import 'dashboard_screen.dart';
import 'settings_screen.dart';
import 'history_screen.dart';
import 'rules_screen.dart';
import 'profile_screen.dart';
import 'live_monitor_screen.dart';
import 'about_screen.dart';
import 'login_screen.dart';
import '../services/auth_service.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _selectedIndex = 0;
  bool _isSidebarHovered = false;

  void _onItemSelected(int index) {
    setState(() {
      _selectedIndex = index;
    });
  }

  @override
  Widget build(BuildContext context) {
    return CallbackShortcuts(
      bindings: {
        const SingleActivator(LogicalKeyboardKey.arrowDown): () {
          if (_selectedIndex < 7) _onItemSelected(_selectedIndex + 1);
        },
        const SingleActivator(LogicalKeyboardKey.arrowUp): () {
          if (_selectedIndex > 0) _onItemSelected(_selectedIndex - 1);
        },
      },
      child: Focus(
        autofocus: true,
        child: AnimatedBuilder(
          animation: themeManager,
          builder: (context, _) {
            final isDark = themeManager.isDarkMode;
            final backgroundColor = AppColors.getBackground(isDark);

            return Scaffold(
              backgroundColor: backgroundColor,
              body: ExcludeSemantics(
                child: Stack(
                  children: [
                    // 1. Main Body (Bottom Layer)
                    AnimatedContainer(
                      duration: const Duration(milliseconds: 300),
                      curve: Curves.easeInOutCubicEmphasized,
                      margin: EdgeInsets.only(left: _isSidebarHovered ? 250 : 90),
                      child: RepaintBoundary(
                        child: AnimatedSwitcher(
                          duration: const Duration(milliseconds: 600),
                          switchInCurve: Curves.easeOutQuart,
                          switchOutCurve: Curves.easeInQuart,
                          transitionBuilder: (child, animation) {
                            return FadeTransition(
                              opacity: animation,
                              child: SlideTransition(
                                position: Tween<Offset>(
                                  begin: const Offset(0, 0.05),
                                  end: Offset.zero,
                                ).animate(animation),
                                child: child,
                              ),
                            );
                          },
                          child: _buildScreen(_selectedIndex),
                        ),
                      ),
                    ),

                    // 2. Sidebar (Top Layer for Shadow)
                    Sidebar(
                      selectedIndex: _selectedIndex,
                      onItemSelected: _onItemSelected,
                      onHoverChanged: (isExpanded) {
                        setState(() => _isSidebarHovered = isExpanded);
                      },
                    ),
                  ],
                ),
              ),
            );
          },
        ),
      ),
    );
  }

  Widget _buildScreen(int index) {
    switch (index) {
      case 0:
        return DashboardScreen(
          key: ValueKey(index), 
          isExpanded: _isSidebarHovered,
          onNavigate: (i) => setState(() => _selectedIndex = i),
        );
      case 1:
        return RulesScreen(
          key: ValueKey(index), 
          isExpanded: _isSidebarHovered,
          onNavigate: (i) => setState(() => _selectedIndex = i),
        );
      case 2:
        return HistoryScreen(
          key: ValueKey(index), 
          isExpanded: _isSidebarHovered,
          onNavigate: (i) => setState(() => _selectedIndex = i),
        );
      case 3:
        return LiveMonitorScreen(
          key: ValueKey(index),
          monitorType: 'main',
          onBack: () => setState(() => _selectedIndex = 0),
          isExpanded: _isSidebarHovered,
          onNavigate: (i) => setState(() => _selectedIndex = i),
        );
      case 4:
        return ProfileScreen(
          key: ValueKey(index),
          onBack: () {
          setState(() => _selectedIndex = 0);
        });
      case 5:
        return SettingsScreen(
          key: ValueKey(index),
          isExpanded: _isSidebarHovered,
          onNavigate: (i) => setState(() => _selectedIndex = i),
        );
      case 6:
        return AboutScreen(
          key: ValueKey(index),
          isExpanded: _isSidebarHovered,
          onNavigate: (i) => setState(() => _selectedIndex = i),
        );
      case 7:
        return const _LogoutHandler();

      // Submenu Items
      case 20:
        return LiveMonitorScreen(
          key: ValueKey(index),
          monitorType: 'main',
          onBack: () => setState(() => _selectedIndex = 0),
        );
      case 21:
        return LiveMonitorScreen(
          key: ValueKey(index),
          monitorType: 'abuse',
          onBack: () => setState(() => _selectedIndex = 0),
        );
      case 22:
        return LiveMonitorScreen(
          key: ValueKey(index),
          monitorType: 'nudity',
          onBack: () => setState(() => _selectedIndex = 0),
        );
      default:
        return Center(key: ValueKey(index), child: const Text("Page not found"));
    }
  }

  Widget _buildPlaceholder(String message, {Key? key}) {
    final isDark = themeManager.isDarkMode;
    final textColor = AppColors.getTextPrimary(isDark);

    return Center(
      key: key,
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.construction_rounded,
              size: 64, color: AppColors.primary.withValues(alpha: 0.5)),
          const SizedBox(height: 16),
          Text(message, style: AppTextStyles.h2.copyWith(color: textColor)),
        ],
      ),
    );
  }
}

class _LogoutHandler extends StatefulWidget {
  const _LogoutHandler();

  @override
  State<_LogoutHandler> createState() => _LogoutHandlerState();
}

class _LogoutHandlerState extends State<_LogoutHandler> {
  bool _isLoggingOut = false;
  late Future<Map<String, dynamic>?> _userFuture;

  @override
  void initState() {
    super.initState();
    _userFuture = AuthService.getLocalUser();
  }

  Future<void> _performLogout() async {
    setState(() => _isLoggingOut = true);
    try {
      final token = await AuthService.getToken();
      if (token != null) {
        await AuthService.logout(token);
      }
      if (mounted) {
        Navigator.pushAndRemoveUntil(
          context,
          MaterialPageRoute(builder: (context) => const LoginScreen()),
          (route) => false,
        );
      }
    } catch (e) {
      if (mounted) {
        Navigator.pushAndRemoveUntil(
          context,
          MaterialPageRoute(builder: (context) => const LoginScreen()),
          (route) => false,
        );
      }
    }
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
          body: Center(
            child: Container(
              constraints: const BoxConstraints(maxWidth: 800),
              margin: const EdgeInsets.all(24),
              child: FutureBuilder<Map<String, dynamic>?>(
                future: _userFuture,
                builder: (context, snapshot) {
                  final user = snapshot.data;
                  final name = user?['name'] ?? 'User';
                  final email = user?['email'] ?? 'user@example.com';
                  final photoUrl = user?['profile_pic'] ?? user?['photo_url'];

                  return Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        'System & Account',
                        style: AppTextStyles.h1.copyWith(
                          color: textColor,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 40),
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Expanded(
                            flex: 2,
                            child: Container(
                              padding: const EdgeInsets.all(32),
                              decoration: BoxDecoration(
                                color: surfaceColor,
                                borderRadius: BorderRadius.circular(30),
                                border: Border.all(color: dividerColor),
                                boxShadow: [
                                  BoxShadow(
                                    color: Colors.black.withValues(alpha: 0.05),
                                    blurRadius: 20,
                                    offset: const Offset(0, 8),
                                  ),
                                ],
                              ),
                              child: Column(
                                children: [
                                  Container(
                                    width: 100,
                                    height: 100,
                                    decoration: BoxDecoration(
                                      shape: BoxShape.circle,
                                      color: AppColors.primary.withValues(alpha: 0.1),
                                      border: Border.all(
                                        color: AppColors.primary.withValues(alpha: 0.2),
                                        width: 2,
                                      ),
                                      image: photoUrl != null && photoUrl.isNotEmpty
                                          ? DecorationImage(
                                              image: NetworkImage(photoUrl),
                                              fit: BoxFit.cover,
                                            )
                                          : null,
                                    ),
                                    child: photoUrl == null || photoUrl.isEmpty
                                        ? Center(
                                            child: Text(
                                              (name.isNotEmpty ? name.substring(0, 1) : 'U').toUpperCase(),
                                              style: TextStyle(
                                                fontSize: 40,
                                                fontWeight: FontWeight.bold,
                                                color: AppColors.primary,
                                              ),
                                            ),
                                          )
                                        : null,
                                  ),
                                  const SizedBox(height: 24),
                                  Text(
                                    name,
                                    style: AppTextStyles.h2.copyWith(
                                      color: textColor,
                                      fontSize: 24,
                                    ),
                                    textAlign: TextAlign.center,
                                  ),
                                  const SizedBox(height: 8),
                                  Text(
                                    email,
                                    style: TextStyle(
                                      color: secondaryTextColor,
                                      fontSize: 14,
                                    ),
                                    textAlign: TextAlign.center,
                                  ),
                                  const SizedBox(height: 24),
                                  Container(
                                    padding: const EdgeInsets.symmetric(
                                        horizontal: 16, vertical: 8),
                                    decoration: BoxDecoration(
                                      color: AppColors.accentGreen.withValues(alpha: 0.1),
                                      borderRadius: BorderRadius.circular(20),
                                      border: Border.all(
                                        color: AppColors.accentGreen.withValues(alpha: 0.2),
                                      ),
                                    ),
                                    child: Row(
                                      mainAxisSize: MainAxisSize.min,
                                      children: [
                                        const Icon(Icons.verified_rounded,
                                            size: 16, color: AppColors.accentGreen),
                                        const SizedBox(width: 8),
                                        Text(
                                          'Active License',
                                          style: TextStyle(
                                            color: AppColors.accentGreen,
                                            fontWeight: FontWeight.w600,
                                            fontSize: 12,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),
                          const SizedBox(width: 24),
                          Expanded(
                            flex: 3,
                            child: Column(
                              children: [
                                Container(
                                  padding: const EdgeInsets.all(24),
                                  decoration: BoxDecoration(
                                    color: surfaceColor,
                                    borderRadius: BorderRadius.circular(24),
                                    border: Border.all(color: dividerColor),
                                  ),
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        'System Information',
                                        style: TextStyle(
                                          color: secondaryTextColor,
                                          fontSize: 13,
                                          fontWeight: FontWeight.w600,
                                          letterSpacing: 1,
                                        ),
                                      ),
                                      const SizedBox(height: 24),
                                      _buildInfoRow(
                                          Icons.laptop_mac_rounded,
                                          'Platform',
                                          'Windows 11',
                                          textColor, secondaryTextColor),
                                      const SizedBox(height: 16),
                                      _buildInfoRow(
                                          Icons.dns_rounded,
                                          'Version',
                                          '1.0.0 (Build 2025)',
                                          textColor, secondaryTextColor),
                                      const SizedBox(height: 16),
                                      _buildInfoRow(
                                          Icons.security_rounded,
                                          'Security Engine',
                                          'Active & Monitoring',
                                          AppColors.accentBlue, secondaryTextColor),
                                    ],
                                  ),
                                ),
                                const SizedBox(height: 24),
                                Row(
                                  children: [
                                    Expanded(
                                      child: _buildActionButton(
                                        icon: Icons.update_rounded,
                                        label: 'Check Updates',
                                        color: AppColors.accentBlue,
                                        onTap: () {
                                          ScaffoldMessenger.of(context).showSnackBar(
                                            const SnackBar(content: Text('Your system is up to date!')),
                                          );
                                        },
                                      ),
                                    ),
                                    const SizedBox(width: 16),
                                    Expanded(
                                      child: _buildActionButton(
                                        icon: Icons.help_outline_rounded,
                                        label: 'Get Support',
                                        color: AppColors.accentPurple,
                                        onTap: () {},
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 24),
                                SizedBox(
                                  width: double.infinity,
                                  child: ElevatedButton(
                                    onPressed: _isLoggingOut ? null : _performLogout,
                                    style: ElevatedButton.styleFrom(
                                      backgroundColor: AppColors.accentRed.withValues(alpha: 0.1),
                                      foregroundColor: AppColors.accentRed,
                                      elevation: 0,
                                      padding: const EdgeInsets.symmetric(vertical: 20),
                                      shape: RoundedRectangleBorder(
                                        borderRadius: BorderRadius.circular(16),
                                        side: BorderSide(
                                          color: AppColors.accentRed.withValues(alpha: 0.5),
                                        ),
                                      ),
                                    ),
                                    child: _isLoggingOut
                                        ? const SizedBox(
                                            height: 20,
                                            width: 20,
                                            child: CircularProgressIndicator(
                                              strokeWidth: 2,
                                              valueColor: AlwaysStoppedAnimation<Color>(
                                                  AppColors.accentRed),
                                            ),
                                          )
                                        : const Row(
                                            mainAxisAlignment: MainAxisAlignment.center,
                                            children: [
                                              Icon(Icons.logout_rounded, size: 20),
                                              SizedBox(width: 12),
                                              Text(
                                                'Sign Out',
                                                style: TextStyle(
                                                  fontSize: 16,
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
                        ],
                      ),
                    ],
                  );
                },
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildInfoRow(IconData icon, String label, String value, Color valueColor, Color labelColor) {
    return Row(
      children: [
        Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(
            color: labelColor.withValues(alpha: 0.1),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Icon(icon, size: 18, color: labelColor),
        ),
        const SizedBox(width: 16),
        Text(
          label,
          style: TextStyle(
            color: labelColor,
            fontSize: 14,
            fontWeight: FontWeight.w500,
          ),
        ),
        const Spacer(),
        Text(
          value,
          style: TextStyle(
            color: valueColor,
            fontSize: 14,
            fontWeight: FontWeight.w600,
          ),
        ),
      ],
    );
  }

  Widget _buildActionButton({
    required IconData icon,
    required String label,
    required Color color,
    required VoidCallback onTap,
  }) {
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 20),
          decoration: BoxDecoration(
            color: color.withValues(alpha: 0.1),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: color.withValues(alpha: 0.2)),
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(icon, color: color, size: 24),
              const SizedBox(height: 8),
              Text(
                label,
                style: TextStyle(
                  color: color,
                  fontWeight: FontWeight.w600,
                  fontSize: 13,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
