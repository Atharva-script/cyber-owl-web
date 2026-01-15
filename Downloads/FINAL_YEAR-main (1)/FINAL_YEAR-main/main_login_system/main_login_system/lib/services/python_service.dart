import 'dart:io';
import 'package:flutter/foundation.dart';

class PythonService {
  static Process? _process;

  /// Starts the Python backend server
  static Future<void> startBackend() async {
    if (_process != null) return; // Already running

    try {
      // Assuming layout:
      // ROOT/
      //   components/api_server.py
      //   main_login_system/main_login_system/ (flutter root)
      
      // Navigate up two levels to reach project root from flutter root
      final projectRoot = Directory.current.parent.parent.path;
      final scriptPath = '$projectRoot\\components\\api_server.py';
      
      final pythonExecutable = 'python'; // Or full path if needed

      if (kDebugMode) {
        print('Starting Python Backend at: $scriptPath');
      }

      _process = await Process.start(
        pythonExecutable,
        [scriptPath],
        workingDirectory: projectRoot, // Ensure correct CWD for database access
        runInShell: true,
        mode: ProcessStartMode.detached, 
      );
      
      if (kDebugMode) {
        print('Python Backend Started (PID: ${_process?.pid})');
        
        // Optional: Pipe stdout for debugging
        _process?.stdout.listen((List<int> data) {
           print('PYTHON: ${String.fromCharCodes(data)}');
        });
        
        _process?.stderr.listen((List<int> data) {
           print('PYTHON ERR: ${String.fromCharCodes(data)}');
        });
      }

    } catch (e) {
      if (kDebugMode) {
        print('Failed to start Python backend: $e');
      }
    }
  }

  /// Kills the Python backend server
  static void stopBackend() {
    if (_process != null) {
      _process!.kill();
      _process = null;
      if (kDebugMode) {
        print('Python Backend Stopped');
      }
    }
  }
}
