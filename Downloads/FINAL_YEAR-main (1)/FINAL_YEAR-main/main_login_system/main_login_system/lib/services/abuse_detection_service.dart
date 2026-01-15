import 'dart:async';
import 'dart:convert';
import 'package:http/http.dart' as http;

/// Represents an abuse alert detected by the system
class AbuseAlert {
  final String timestamp;
  final String source;
  final String label;
  final double score;
  final String? sentence;
  final String type;
  final String? matched;
  final double? latencyMs;

  AbuseAlert({
    required this.timestamp,
    required this.source,
    required this.label,
    required this.score,
    this.sentence,
    required this.type,
    this.matched,
    this.latencyMs,
  });

  factory AbuseAlert.fromJson(Map<String, dynamic> json) {
    return AbuseAlert(
      timestamp: json['timestamp'] ?? '',
      source: json['source'] ?? '',
      label: json['label'] ?? '',
      score: (json['score'] ?? 0.0).toDouble(),
      sentence: json['sentence'],
      type: json['type'] ?? 'abuse',
      matched: json['matched'],
      latencyMs: json['latency_ms']?.toDouble(),
    );
  }

  // Helper for offline mode
  factory AbuseAlert.mock() {
    return AbuseAlert(
      timestamp: DateTime.now().toIso8601String(),
      source: 'Offline Mic',
      label: 'Toxic Language',
      score: 0.95,
      sentence: 'This is a simulated toxic sentence for testing.',
      type: 'abuse',
      matched: 'toxic',
      latencyMs: 150,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'timestamp': timestamp,
      'source': source,
      'label': label,
      'score': score,
      'sentence': sentence,
      'type': type,
      'matched': matched,
      'latency_ms': latencyMs,
    };
  }

  bool get isHighConfidence => score >= 0.9;
}

/// Represents a live transcript segment
class LiveTranscript {
  final String timestamp;
  final String text;
  final String type;

  LiveTranscript(
      {required this.timestamp, required this.text, required this.type});

  factory LiveTranscript.fromJson(Map<String, dynamic> json) {
    return LiveTranscript(
      timestamp: json['timestamp'] ?? '',
      text: json['text'] ?? '',
      type: json['type'] ?? 'unknown',
    );
  }
}

/// Statistics about detected alerts
class AlertStats {
  final int total;
  final int highConfidence;
  final Map<String, int> bySource;
  final Map<String, int> byType;

  AlertStats({
    required this.total,
    required this.highConfidence,
    required this.bySource,
    required this.byType,
  });

  factory AlertStats.fromJson(Map<String, dynamic> json) {
    return AlertStats(
      total: json['total'] ?? 0,
      highConfidence: json['high_confidence'] ?? 0,
      bySource: Map<String, int>.from(json['by_source'] ?? {}),
      byType: Map<String, int>.from(json['by_type'] ?? {}),
    );
  }
}

/// Monitoring status information
class MonitoringStatus {
  final bool running;
  final String? startTime;
  final int alertsCount;
  final int uptimeSeconds;

  MonitoringStatus({
    required this.running,
    this.startTime,
    required this.alertsCount,
    required this.uptimeSeconds,
  });

  factory MonitoringStatus.fromJson(Map<String, dynamic> json) {
    return MonitoringStatus(
      running: json['running'] ?? false,
      startTime: json['start_time']?.toString(),
      alertsCount: json['alerts_count'] ?? 0,
      uptimeSeconds: json['uptime_seconds'] ?? 0,
    );
  }

  String get uptimeFormatted {
    if (uptimeSeconds < 60) return '${uptimeSeconds}s';
    if (uptimeSeconds < 3600) {
      return '${uptimeSeconds ~/ 60}m ${uptimeSeconds % 60}s';
    }
    final hours = uptimeSeconds ~/ 3600;
    final minutes = (uptimeSeconds % 3600) ~/ 60;
    return '${hours}h ${minutes}m';
  }
}

/// Service for communicating with Python abuse detection API
class AbuseDetectionService {
  static const String baseUrl = 'http://127.0.0.1:5000/api';
  static const Duration pollingInterval = Duration(seconds: 2);
  static const Duration requestTimeout = Duration(seconds: 10);

  static bool isOfflineMode = false;

  Timer? _pollingTimer;
  final StreamController<List<AbuseAlert>> _alertsController =
      StreamController<List<AbuseAlert>>.broadcast();
  final StreamController<List<LiveTranscript>> _transcriptsController =
      StreamController<List<LiveTranscript>>.broadcast();
  final StreamController<MonitoringStatus> _statusController =
      StreamController<MonitoringStatus>.broadcast();

  /// Stream of alerts (updates every 2 seconds when monitoring)
  Stream<List<AbuseAlert>> get alertsStream => _alertsController.stream;

  /// Stream of live transcripts
  Stream<List<LiveTranscript>> get transcriptsStream =>
      _transcriptsController.stream;

  /// Stream of monitoring status
  Stream<MonitoringStatus> get statusStream => _statusController.stream;

  /// Check if API server is healthy
  Future<bool> checkHealth() async {
    if (isOfflineMode) return true; // Always healthy in offline mode

    try {
      final response =
          await http.get(Uri.parse('$baseUrl/health')).timeout(requestTimeout);
      if (response.statusCode == 200 && response.body.isNotEmpty) {
        try {
          json.decode(response.body);
          return true;
        } catch (e) {
          // print('Health check: Invalid JSON response');
          return false;
        }
      }
      return false;
    } catch (e) {
      // print('Health check error: $e');
      return false;
    }
  }

  /// Start audio monitoring
  Future<Map<String, dynamic>> startMonitoring() async {
    if (isOfflineMode) {
      startPolling();
      return {'success': true, 'message': 'Started (Offline Mode)'};
    }

    try {
      final response =
          await http.post(Uri.parse('$baseUrl/start')).timeout(requestTimeout);

      if (response.body.isEmpty) {
        return {'success': false, 'error': 'Empty response from server'};
      }

      final data = json.decode(response.body);

      if (response.statusCode == 200) {
        startPolling();
        return {'success': true, 'message': data['message'] ?? 'Started'};
      } else {
        return {
          'success': false,
          'error': data['error'] ?? 'Failed to start monitoring'
        };
      }
    } catch (e) {
      // print('Start monitoring error: $e');
      return {'success': false, 'error': e.toString()};
    }
  }

  /// Stop audio monitoring (requires secret code)
  Future<Map<String, dynamic>> stopMonitoring({String? secretCode}) async {
    if (isOfflineMode) {
      stopPolling();
      // Simple mock validation
      if (secretCode == '1234') {
        // Default mock code
        return {
          'success': true,
          'message': 'Stopped (Offline Mode)',
          'uptime': 120
        };
      }
      // Allow any code in offline mode usually, but simulate check if needed
      return {
        'success': true,
        'message': 'Stopped (Offline Mode)',
        'uptime': 120
      };
    }

    try {
      stopPolling();

      final response = await http
          .post(
            Uri.parse('$baseUrl/stop'),
            headers: {'Content-Type': 'application/json'},
            body: json.encode({'secret_code': secretCode}),
          )
          .timeout(requestTimeout);

      if (response.body.isEmpty) {
        return {'success': false, 'error': 'Empty response from server'};
      }

      final data = json.decode(response.body);

      if (response.statusCode == 403) {
        return {
          'success': false,
          'error': data['error'] ?? 'Invalid Secret Code'
        };
      }

      return {
        'success': response.statusCode == 200,
        'message': data['message'] ?? 'Stopped',
        'uptime': data['uptime_seconds']
      };
    } catch (e) {
      // print('Stop monitoring error: $e');
      return {'success': false, 'error': e.toString()};
    }
  }

  /// Get current monitoring status
  Future<MonitoringStatus> getStatus() async {
    if (isOfflineMode) {
      // Mock status
      return MonitoringStatus(
          running: _pollingTimer != null,
          startTime: DateTime.now()
              .subtract(const Duration(minutes: 5))
              .toIso8601String(),
          alertsCount: 5,
          uptimeSeconds: 300);
    }

    try {
      final response =
          await http.get(Uri.parse('$baseUrl/status')).timeout(requestTimeout);

      if (response.statusCode == 200 && response.body.isNotEmpty) {
        try {
          return MonitoringStatus.fromJson(json.decode(response.body));
        } catch (e) {
          // print('Status parse error: $e');
        }
      }

      return MonitoringStatus(running: false, alertsCount: 0, uptimeSeconds: 0);
    } catch (e) {
      // print('Get status error: $e');
      return MonitoringStatus(running: false, alertsCount: 0, uptimeSeconds: 0);
    }
  }

  /// Get recent alerts
  Future<List<AbuseAlert>> getAlerts({int limit = 50}) async {
    if (isOfflineMode) {
      // Return some mock alerts
      return List.generate(3, (index) => AbuseAlert.mock());
    }

    try {
      final uri = Uri.parse('$baseUrl/alerts?limit=$limit');
      // print('Fetching alerts from: $uri');
      final response = await http.get(uri).timeout(requestTimeout);

      if (response.statusCode == 200 && response.body.isNotEmpty) {
        try {
          final data = json.decode(response.body);
          final List alertsJson = data['alerts'] ?? [];
          // print('Loaded ${alertsJson.length} alerts from server');
          return alertsJson.map((json) => AbuseAlert.fromJson(json)).toList();
        } catch (e) {
          // print('Alerts parse error: $e');
        }
      } else {
        // print('Failed to fetch alerts. Status: ${response.statusCode}, Body: ${response.body}');
      }

      return [];
    } catch (e) {
      // print('Get alerts error: $e');
      return [];
    }
  }

  /// Clear all alerts
  Future<bool> clearAlerts() async {
    try {
      final response = await http
          .post(Uri.parse('$baseUrl/alerts/clear'))
          .timeout(requestTimeout);
      return response.statusCode == 200;
    } catch (e) {
      return false;
    }
  }

  /// Get alert statistics
  Future<AlertStats?> getAlertStats() async {
    try {
      final response = await http
          .get(Uri.parse('$baseUrl/alerts/stats'))
          .timeout(requestTimeout);

      if (response.statusCode == 200) {
        return AlertStats.fromJson(json.decode(response.body));
      }
    } catch (e) {
      return null;
    }
    return null;
  }

  /// Get recent transcripts
  Future<List<LiveTranscript>> getTranscripts({int limit = 100}) async {
    try {
      final response = await http
          .get(Uri.parse('$baseUrl/transcripts?limit=$limit'))
          .timeout(requestTimeout);

      if (response.statusCode == 200 && response.body.isNotEmpty) {
        try {
          final data = json.decode(response.body);
          final List list = data['transcripts'] ?? [];
          return list.map((json) => LiveTranscript.fromJson(json)).toList();
        } catch (e) {
          // print('Transcripts parse error: $e');
        }
      }
      return [];
    } catch (e) {
      // print('Get transcripts error: $e');
      return [];
    }
  }

  /// Get current email configuration
  Future<Map<String, dynamic>?> getEmailConfig() async {
    try {
      final response =
          await http.get(Uri.parse('$baseUrl/config')).timeout(requestTimeout);

      if (response.statusCode == 200) {
        return json.decode(response.body);
      }
    } catch (e) {
      return null;
    }
    return null;
  }

  /// Update email configuration (only receiver email)
  Future<bool> updateEmailConfig({
    required String receiverEmail,
  }) async {
    if (isOfflineMode) {
      return true; // Mock success
    }

    try {
      final response = await http
          .post(
            Uri.parse('$baseUrl/config'),
            headers: {'Content-Type': 'application/json'},
            body: json.encode({
              'email_to': receiverEmail,
            }),
          )
          .timeout(requestTimeout);

      return response.statusCode == 200;
    } catch (e) {
      return false;
    }
  }

  /// Sync state with server and start polling if running
  Future<void> syncState() async {
    final status = await getStatus();
    _statusController.add(status);

    if (status.running) {
      startPolling();
    } else {
      stopPolling();
    }
  }

  /// Start polling for updates
  void startPolling() {
    stopPolling(); // Stop any existing timer

    _pollingTimer = Timer.periodic(pollingInterval, (_) async {
      // Get latest alerts
      final alerts = await getAlerts();
      if (!_alertsController.isClosed) _alertsController.add(alerts);

      // Get latest transcripts
      final transcripts = await getTranscripts();
      if (!_transcriptsController.isClosed) {
        _transcriptsController.add(transcripts);
      }

      // Get latest status
      final status = await getStatus();
      if (!_statusController.isClosed) _statusController.add(status);
    });

    // Initial fetch
    getAlerts().then((alerts) {
      if (!_alertsController.isClosed) _alertsController.add(alerts);
    });
    getTranscripts().then((transcripts) {
      if (!_transcriptsController.isClosed) {
        _transcriptsController.add(transcripts);
      }
    });
    getStatus().then((status) {
      if (!_statusController.isClosed) _statusController.add(status);
    });
  }

  /// Stop polling
  void stopPolling() {
    _pollingTimer?.cancel();
    _pollingTimer = null;
  }

  /// Dispose resources
  void dispose() {
    stopPolling();
    _alertsController.close();
    _transcriptsController.close();
    _statusController.close();
  }
}
