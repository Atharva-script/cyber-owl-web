import 'package:flutter/material.dart';

class AppColors {
  // ToxiGuard Primary Palette
  static const Color primary = Color(0xFFAC6AFF); // Purple
  static const Color primaryDark = Color(0xFF7A3BBF);
  static const Color primaryLight = Color(0xFF1F1F1F);

  // Accent Colors (Shared - Optimized for both themes)
  static const Color accentBlue = Color(0xFF3B82F6);
  static const Color accentCyan = Color(0xFF33BBCF);
  static const Color accentOrange = Color(0xFFFF9F67);
  static const Color accentGreen = Color(0xFF2BB17C);
  static const Color accentRed = Color(0xFFFF5252);
  static const Color accentPurple = Color(0xFFA855F7);
  static const Color accentAmber = Color(0xFFF59E0B);
  static const Color accentTeal = Color(0xFF14B8A6);
  static const Color accentIndigo = Color(0xFF6366F1);
  static const Color accentPink = Color(0xFFEC4899);

  // ============= DARK THEME COLORS =============
  static const Color sidebarBackground = Color(0xFF111111); // Light Black
  static const Color background = Color(0xFF050505); // Almost Black
  static const Color surface = Color(0xFF121212); // Dark Surface
  static const Color sidebarDark = Color(0xFF000000);

  // Dark Theme Text
  static const Color textPrimary = Color(0xFFFFFFFF); // White
  static const Color textSecondary = Color(0xFF9CA3AF); // Light Grey
  static const Color textLight = Color(0xFFE5E7EB);

  // Dark Theme Divider
  static const Color divider = Color(0xFF333333);

  // ============= LIGHT THEME COLORS =============
  static const Color sidebarBackgroundLight = Color(0xFFFFFFFF); // White
  static const Color backgroundLight = Color(0xFFF8FAFC); // Very Light Gray
  static const Color surfaceLight = Color(0xFFFFFFFF); // White

  // Light Theme Text
  static const Color textPrimaryLight = Color(0xFF1F2937); // Dark Gray
  static const Color textSecondaryLight = Color(0xFF6B7280); // Medium Gray
  static const Color textLightTheme = Color(0xFF374151);

  // Light Theme Divider
  static const Color dividerLight = Color(0xFFE5E7EB);

  // ============= THEME-AWARE GETTERS =============
  static Color getSidebarBackground(bool isDark) =>
      isDark ? sidebarBackground : sidebarBackgroundLight;

  static Color getBackground(bool isDark) =>
      isDark ? background : backgroundLight;

  static Color getSurface(bool isDark) => isDark ? surface : surfaceLight;

  static Color getTextPrimary(bool isDark) =>
      isDark ? textPrimary : textPrimaryLight;

  static Color getTextSecondary(bool isDark) =>
      isDark ? textSecondary : textSecondaryLight;

  static Color getDivider(bool isDark) => isDark ? divider : dividerLight;
}
