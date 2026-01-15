import 'package:flutter/material.dart';
import 'dart:async';

import '../theme/app_colors.dart';
import '../theme/app_text_styles.dart';
import '../theme/theme_manager.dart';
import '../services/auth_service.dart';

class TopBar extends StatefulWidget {
  final bool isExpanded;
  final VoidCallback? onRefresh;
  final Function(String)? onSearch;
  final VoidCallback? onNotificationTap;
  final VoidCallback? onSavedTap;
  final VoidCallback? onProfileTap;

  const TopBar({
    super.key,
    this.isExpanded = false,
    this.onRefresh,
    this.onSearch,
    this.onNotificationTap,
    this.onSavedTap,
    this.onProfileTap,
  });

  @override
  State<TopBar> createState() => _TopBarState();
}

class _TopBarState extends State<TopBar> with TickerProviderStateMixin {
  late AnimationController _gradientController;
  AnimationController? _spinController;
  late Animation<double> _gradientAnimation;

  // User Data
  String? _userName;
  String? _userPhotoUrl;
  bool _isActive = false;
  Timer? _statusTimer;
  final TextEditingController _searchController = TextEditingController();

  @override
  void initState() {
    super.initState();
    // 1. Setup Gradient Animation
    _gradientController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 10),
    )..repeat(reverse: true);

    _spinController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 5),
    )..repeat();

    _gradientAnimation =
        Tween<double>(begin: 0.0, end: 1.0).animate(_gradientController);

    // 2. Fetch User Status
    _checkUserStatus();
    // Poll status every 30 seconds
    _statusTimer =
        Timer.periodic(const Duration(seconds: 30), (_) => _checkUserStatus());
  }

  Future<void> _checkUserStatus() async {
    try {
      final token = await AuthService.getToken();
      if (token != null) {
        final user = await AuthService.getCurrentUser(token);
        if (mounted) {
          setState(() {
            _userName = user['name'] ?? 'User';
            final pic = user['profile_pic']; // matches backend key
            if (pic != null && pic.toString().isNotEmpty) {
              if (pic.toString().startsWith('http')) {
                _userPhotoUrl = pic;
              } else {
                _userPhotoUrl = 'http://127.0.0.1:5000/$pic';
              }
            } else {
              _userPhotoUrl = null;
            }
            _isActive = true;
          });
        }
      } else {
        if (mounted) setState(() => _isActive = false);
      }
    } catch (e) {
      if (mounted) setState(() => _isActive = false);
    }
  }

  @override
  void dispose() {
    _gradientController.dispose();
    _spinController?.dispose();
    _statusTimer?.cancel();
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isDark = themeManager.isDarkMode;

    _spinController ??= AnimationController(
      vsync: this,
      duration: const Duration(seconds: 5),
    )..repeat();

    final topBarBg = AppColors.getSidebarBackground(isDark);
    final textColor = AppColors.getTextPrimary(isDark);
    final secondaryTextColor = AppColors.getTextSecondary(isDark);
    final surfaceColor = AppColors.getSurface(isDark);

    // Search box border: black in light mode, white in dark mode
    final searchBorderColor = isDark ? Colors.white : Colors.black;

    return AnimatedBuilder(
      animation: Listenable.merge([_gradientController, _spinController!]),
      builder: (context, child) {
        return Container(
          width: double.infinity,
          height: 80,
          padding: const EdgeInsets.fromLTRB(
              4, 25, 20, 8), // Increased top padding for alignment
          decoration: BoxDecoration(
            gradient: LinearGradient(
              colors: [
                topBarBg.withValues(alpha: 0.9),
                topBarBg.withValues(alpha: 0.95),
                topBarBg.withValues(alpha: 0.9),
              ],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              stops: [0.0, 0.5 + (_gradientAnimation.value * 0.1), 1.0],
            ),
            border: Border(
              bottom: BorderSide(
                  color: AppColors.accentBlue.withValues(alpha: 0.1), width: 1),
            ),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              // Search Bar - Aligned to extreme left
              // Search Bar - Permanently Expanded
              // Animated Search Bar Container to slide out of sidebar way
              AnimatedContainer(
                duration: const Duration(milliseconds: 300),
                curve: Curves.easeInOutCubicEmphasized,
                width: 300,
                height: 40,
                margin: EdgeInsets.only(left: widget.isExpanded ? 180 : 20),
                decoration: BoxDecoration(
                  color: Colors.transparent,
                  borderRadius: BorderRadius.circular(50),
                  border: Border.all(
                      color:
                          searchBorderColor, // Fully opaque to match other icons
                      width: 1.5),
                ),
                child: TextField(
                  controller: _searchController,
                  onChanged: widget.onSearch,
                  onSubmitted: widget.onSearch,
                  textAlignVertical: TextAlignVertical.center,
                  style: TextStyle(
                      color: textColor,
                      fontSize: 13,
                      fontWeight: FontWeight.w500),
                  cursorColor: textColor,
                  decoration: InputDecoration(
                    hintText: 'Search alerts...',
                    hintStyle: AppTextStyles.body.copyWith(
                        color: secondaryTextColor.withValues(alpha: 0.6),
                        fontSize: 13,
                        fontWeight:
                            isDark ? FontWeight.bold : FontWeight.normal),
                    prefixIcon: Icon(Icons.search, color: textColor, size: 18),
                    border: InputBorder.none,
                    isDense: true,
                    contentPadding: EdgeInsets.zero,
                  ),
                ),
              ),

              const SizedBox(width: 16),

              // Action Icons and Profile Group
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  _buildIconAction(Icons.refresh_rounded, 'Refresh Data',
                      onTap: widget.onRefresh,
                      surfaceColor: surfaceColor,
                      textColor: textColor),
                  const SizedBox(width: 12),
                  _buildIconAction(
                      Icons.notifications_none_rounded, 'Notifications',
                      onTap: widget.onNotificationTap,
                      surfaceColor: surfaceColor,
                      textColor: textColor),
                  const SizedBox(width: 12),
                  _buildIconAction(Icons.bookmark_border_rounded, 'Saved Alerts',
                      onTap: widget.onSavedTap,
                      surfaceColor: surfaceColor,
                      textColor: textColor),

                  const SizedBox(width: 24),

                  // Status & Profile
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      // Dynamic Status Indicator
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 12, vertical: 6),
                        decoration: BoxDecoration(
                            color: _isActive
                                ? Colors.green.withValues(alpha: 0.1)
                                : Colors.red.withValues(alpha: 0.1),
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(
                                color: _isActive
                                    ? Colors.green.withValues(alpha: 0.3)
                                    : Colors.red.withValues(alpha: 0.3))),
                        child: Row(
                          children: [
                            _BlinkingLight(isActive: _isActive),
                            const SizedBox(width: 8),
                            Text(
                              _isActive ? 'Active Now' : 'Inactive',
                              style: TextStyle(
                                  color: _isActive
                                      ? Colors.green[700]
                                      : Colors.red[700],
                                  fontWeight: FontWeight.w600,
                                  fontSize: 12),
                            ),
                          ],
                        ),
                      ),

                      const SizedBox(width: 16),

                      // User Name & Profile Pill
                      GestureDetector(
                        onTap: widget.onProfileTap,
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                              horizontal: 6, vertical: 6),
                          decoration: BoxDecoration(
                            color: surfaceColor,
                            borderRadius: BorderRadius.circular(30),
                            border: Border.all(
                                color: textColor.withValues(alpha: 0.1)),
                            boxShadow: [
                              BoxShadow(
                                color: Colors.black.withValues(alpha: 0.05),
                                blurRadius: 4,
                                offset: const Offset(0, 2),
                              )
                            ],
                          ),
                          child: Row(
                            children: [
                              const SizedBox(width: 10),
                              Text(
                                _userName ?? 'User',
                                style: TextStyle(
                                  color: textColor,
                                  fontWeight: FontWeight.w600,
                                  fontSize: 13,
                                ),
                              ),
                              const SizedBox(width: 10),
                              Container(
                                height: 32,
                                width: 32,
                                decoration: BoxDecoration(
                                  shape: BoxShape.circle,
                                  color: surfaceColor,
                                  image: _userPhotoUrl != null
                                      ? DecorationImage(
                                          image: NetworkImage(_userPhotoUrl!),
                                          fit: BoxFit.cover)
                                      : null,
                                ),
                                child: _userPhotoUrl == null
                                    ? Icon(Icons.person,
                                        color: secondaryTextColor, size: 20)
                                    : null,
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  )
                ],
              )
            ],
          ),
        );
      },
    );
  }

  Widget _buildIconAction(IconData icon, String tooltip,
      {required Color surfaceColor,
      required Color textColor,
      VoidCallback? onTap}) {
    return Container(
      width: 36,
      height: 36,
      decoration: BoxDecoration(
        color: surfaceColor,
        shape: BoxShape.circle,
        border: Border.all(
            color: textColor, width: 1.5), // Minimal monochrome border
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(50),
          child: Tooltip(
            message: tooltip,
            child: Icon(
              icon,
              color: textColor, // Minimal monochrome icon
              size: 20,
            ),
          ),
        ),
      ),
    );
  }
}

class _BlinkingLight extends StatefulWidget {
  final bool isActive;
  const _BlinkingLight({required this.isActive});

  @override
  State<_BlinkingLight> createState() => _BlinkingLightState();
}

class _BlinkingLightState extends State<_BlinkingLight>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 1),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    Color baseColor = widget.isActive ? Colors.green : Colors.red;

    return AnimatedBuilder(
      animation: _controller,
      builder: (context, child) {
        return Container(
          width: 8,
          height: 8,
          decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: baseColor,
              boxShadow: [
                BoxShadow(
                  color: baseColor.withValues(alpha: 0.6 * _controller.value),
                  blurRadius: 6,
                  spreadRadius: 2 * _controller.value,
                )
              ]),
        );
      },
    );
  }
}
