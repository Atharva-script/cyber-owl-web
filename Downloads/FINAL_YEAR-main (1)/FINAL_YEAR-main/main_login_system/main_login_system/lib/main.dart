import 'package:flutter/material.dart';

import 'screens/login_screen.dart';
import 'theme/app_colors.dart';
import 'theme/theme_manager.dart';
import 'services/python_service.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // Start Backend on App Launch
  // await PythonService.startBackend();
  runApp(const MyApp());
}

class MyApp extends StatefulWidget {
  const MyApp({super.key});

  @override
  State<MyApp> createState() => _MyAppState();
}

class _MyAppState extends State<MyApp> with WidgetsBindingObserver {
  
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    // Optional: Stop backend when app is paused/detached
    if (state == AppLifecycleState.detached) {
       PythonService.stopBackend();
    }
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: themeManager,
      builder: (context, child) {
        return MaterialApp(
          title: 'Login System',
          debugShowCheckedModeBanner: false,
          themeMode: themeManager.themeMode,
          // LIGHT THEME
          theme: ThemeData(
            brightness: Brightness.light,
            scaffoldBackgroundColor: AppColors.backgroundLight,
            colorScheme: const ColorScheme.light(
              primary: AppColors.accentBlue,
              secondary: AppColors.primary,
              surface: AppColors.surfaceLight,
              onSurface: AppColors.textPrimaryLight,
            ),
            appBarTheme: const AppBarTheme(
              backgroundColor: AppColors.surfaceLight,
              foregroundColor: AppColors.textPrimaryLight,
            ),
            cardColor: AppColors.surfaceLight,
            dividerColor: AppColors.dividerLight,
            useMaterial3: true,
          ),
          // DARK THEME
          darkTheme: ThemeData(
            brightness: Brightness.dark,
            scaffoldBackgroundColor: Colors.black,
            colorScheme: const ColorScheme.dark(
              primary: AppColors.accentBlue,
              secondary: AppColors.primary,
              surface: Colors.black,
              onSurface: Colors.white,
            ),
            appBarTheme: const AppBarTheme(
              backgroundColor: AppColors.sidebarBackground,
              foregroundColor: AppColors.textPrimary,
            ),
            cardColor: AppColors.surface,
            dividerColor: AppColors.divider,
            useMaterial3: true,
          ),
          home: const LoginScreen(),
        );
      },
    );
  }
}
