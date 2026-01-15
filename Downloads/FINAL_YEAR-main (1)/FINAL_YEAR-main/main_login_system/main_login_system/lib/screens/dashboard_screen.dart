import 'package:flutter/material.dart';
import 'dart:async';
import 'package:fl_chart/fl_chart.dart';
import '../theme/app_colors.dart';
import '../theme/app_text_styles.dart';
import '../theme/theme_manager.dart';
import '../widgets/top_bar.dart';
import '../widgets/stat_card.dart';
import '../services/dashboard_service.dart';
import '../services/auth_service.dart';

class DashboardScreen extends StatefulWidget {
  final bool isExpanded;
  final Function(int)? onNavigate;

  const DashboardScreen({
    super.key,
    this.isExpanded = false,
    this.onNavigate,
  });

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  Map<String, dynamic> _stats = {};
  List<dynamic> _alerts = [];
  Map<String, dynamic> _status = {'running': false, 'uptime_seconds': 0};
  List<dynamic> _filteredAlerts = [];
  String _searchQuery = '';
  Map<String, dynamic>? _userData;
  bool _isLoading = true;
  Timer? _refreshTimer;

  @override
  void initState() {
    super.initState();
    _loadAllData();
    // Refresh every 4 seconds for "real-time" feel
    _refreshTimer = Timer.periodic(const Duration(seconds: 4), (timer) {
      if (mounted) _refreshData();
    });
  }

  @override
  void dispose() {
    _refreshTimer?.cancel();
    super.dispose();
  }

  Future<void> _loadAllData() async {
    if (mounted) setState(() => _isLoading = true);
    final user = await AuthService.getLocalUser();
    final stats = await DashboardService.getStats();
    final alerts = await DashboardService.getAlerts();
    final status = await DashboardService.getStatus();

    if (mounted) {
      setState(() {
        _userData = user;
        _stats = stats;
        _alerts = alerts;
        _filteredAlerts = _filterAlerts(alerts, _searchQuery);
        _status = status;
        _isLoading = false;
      });
    }
  }

  Future<void> _refreshData() async {
    final stats = await DashboardService.getStats();
    final alerts = await DashboardService.getAlerts();
    final status = await DashboardService.getStatus();

    if (mounted) {
      setState(() {
        _stats = stats;
        _alerts = alerts;
        _filteredAlerts = _filterAlerts(alerts, _searchQuery);
        _status = status;
      });
    }
  }

  List<dynamic> _filterAlerts(List<dynamic> alerts, String query) {
    if (query.isEmpty) return alerts;
    final lowercaseQuery = query.toLowerCase();
    return alerts.where((alert) {
      final text = (alert['text'] ?? '').toString().toLowerCase();
      final type = (alert['type'] ?? '').toString().toLowerCase();
      return text.contains(lowercaseQuery) || type.contains(lowercaseQuery);
    }).toList();
  }

  void _onSearch(String query) {
    setState(() {
      _searchQuery = query;
      _filteredAlerts = _filterAlerts(_alerts, query);
    });
  }

  void _showNotifications() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: AppColors.getSurface(themeManager.isDarkMode),
        title: Text('Recent Notifications', style: TextStyle(color: AppColors.getTextPrimary(themeManager.isDarkMode))),
        content: SizedBox(
          width: 400,
          height: 300,
          child: _alerts.isEmpty 
            ? const Center(child: Text('No new notifications'))
            : ListView.separated(
                itemCount: _alerts.length > 10 ? 10 : _alerts.length,
                separatorBuilder: (_, __) => const Divider(),
                itemBuilder: (context, index) {
                  final alert = _alerts[index];
                  return ListTile(
                    leading: const Icon(Icons.warning_amber_rounded, color: Colors.orange),
                    title: Text(alert['type'] ?? 'Alert', style: const TextStyle(fontWeight: FontWeight.bold)),
                    subtitle: Text(alert['text'] ?? '', maxLines: 1, overflow: TextOverflow.ellipsis),
                    trailing: Text('${((alert['score'] ?? 0.0) * 100).toInt()}%'),
                  );
                },
              ),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Close')),
        ],
      ),
    );
  }

  String _formatUptime(int seconds) {
    if (seconds <= 0) return "0s";
    final Duration duration = Duration(seconds: seconds);
    if (duration.inHours > 0) {
      return "${duration.inHours}h ${duration.inMinutes.remainder(60)}m";
    } else if (duration.inMinutes > 0) {
      return "${duration.inMinutes}m ${duration.inSeconds.remainder(60)}s";
    }
    return "${seconds}s";
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: themeManager,
      builder: (context, _) {
        final isDark = themeManager.isDarkMode;
        final backgroundColor = AppColors.getBackground(isDark);
        final textColor = AppColors.getTextPrimary(isDark);
        final secondaryTextColor = AppColors.getTextSecondary(isDark);
        final surfaceColor = AppColors.getSurface(isDark);
        final dividerColor = AppColors.getDivider(isDark);

        if (_isLoading) {
          return Container(
            color: backgroundColor,
            child: const Center(child: CircularProgressIndicator(color: AppColors.primary)),
          );
        }

        return Container(
          width: double.infinity,
          height: double.infinity,
          color: backgroundColor,
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                TopBar(
                  isExpanded: widget.isExpanded,
                  onRefresh: _refreshData,
                  onSearch: _onSearch,
                  onNotificationTap: _showNotifications,
                  onProfileTap: () {
                    widget.onNavigate?.call(4);
                  },
                ),
                const SizedBox(height: 12),
                
                _buildWelcomeHeader(textColor, secondaryTextColor),
                const SizedBox(height: 32),

                _buildStatsGrid(),
                const SizedBox(height: 32),

                // Responsive Layout for Charts and Activity
                _buildResponsiveMainContent(surfaceColor, dividerColor, textColor, secondaryTextColor),
                
                const SizedBox(height: 32),
                
                // Bottom Row: Threat Distribution and Performance
                _buildBottomRow(surfaceColor, dividerColor, textColor, secondaryTextColor),
                
                const SizedBox(height: 40),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildWelcomeHeader(Color textColor, Color secondaryTextColor) {
    final name = _userData?['name'] ?? 'User';
    final isMonitoring = _status['running'] == true;
    
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Welcome, $name',
                style: AppTextStyles.h1.copyWith(color: textColor, fontSize: 32, fontWeight: FontWeight.w900),
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 4),
              Text(
                'Security status: ${isMonitoring ? "Secure & Monitoring" : "Protection Disabled"}',
                style: AppTextStyles.subBody.copyWith(color: secondaryTextColor, fontWeight: FontWeight.w500),
              ),
            ],
          ),
        ),
        _buildStatusPill(isMonitoring),
      ],
    );
  }

  Widget _buildStatusPill(bool isActive) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
      decoration: BoxDecoration(
        color: isActive ? Colors.green.withValues(alpha: 0.1) : Colors.red.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(30),
        border: Border.all(color: isActive ? Colors.green.withValues(alpha: 0.2) : Colors.red.withValues(alpha: 0.2)),
        boxShadow: [
          if (isActive) BoxShadow(
            color: Colors.green.withValues(alpha: 0.1),
            blurRadius: 10,
            spreadRadius: 2,
          )
        ]
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 8,
            height: 8,
            decoration: BoxDecoration(
              color: isActive ? Colors.green : Colors.red,
              shape: BoxShape.circle,
            ),
          ),
          const SizedBox(width: 10),
          Text(
            isActive ? 'LIVE MONITORING' : 'OFFLINE',
            style: TextStyle(
              color: isActive ? Colors.green : Colors.red,
              fontWeight: FontWeight.w800,
              fontSize: 11,
              letterSpacing: 1,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatsGrid() {
    final total = _stats['total'] ?? 0;
    final highConf = _stats['high_confidence'] ?? 0;
    final uptime = _formatUptime(_status['uptime_seconds'] ?? 0);
    
    return LayoutBuilder(
      builder: (context, constraints) {
        int crossAxisCount = 4;
        if (constraints.maxWidth < 600) crossAxisCount = 1;
        else if (constraints.maxWidth < 1100) crossAxisCount = 2;

        return GridView.count(
          crossAxisCount: crossAxisCount,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          mainAxisSpacing: 20,
          crossAxisSpacing: 20,
          childAspectRatio: 1.3,
          children: [
            StatCard(
              title: 'Total Threats',
              value: total.toString(),
              icon: Icons.shield_outlined,
              iconColor: AppColors.primary,
              progress: 0.65,
            ),
            StatCard(
              title: 'Critical Alerts',
              value: highConf.toString(),
              icon: Icons.gavel_rounded,
              iconColor: AppColors.accentRed,
              progress: total > 0 ? (highConf / total) : 0,
            ),
            StatCard(
              title: 'System Uptime',
              value: uptime,
              icon: Icons.timer_outlined,
              iconColor: AppColors.accentGreen,
              progress: 1.0,
            ),
            StatCard(
              title: 'Security Score',
              value: total > 10 ? '78%' : '98%',
              icon: Icons.analytics_outlined,
              iconColor: AppColors.accentBlue,
              progress: 0.98,
            ),
          ],
        );
      }
    );
  }

  Widget _buildResponsiveMainContent(Color surfaceColor, Color dividerColor, Color textColor, Color secondaryTextColor) {
    return LayoutBuilder(
      builder: (context, constraints) {
        if (constraints.maxWidth > 1100) {
          return Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(flex: 3, child: _buildActivityChart(surfaceColor, dividerColor, textColor, secondaryTextColor)),
              const SizedBox(width: 24),
              Expanded(flex: 2, child: _buildRecentActivity(surfaceColor, dividerColor, textColor, secondaryTextColor)),
            ],
          );
        } else {
          return Column(
            children: [
              _buildActivityChart(surfaceColor, dividerColor, textColor, secondaryTextColor),
              const SizedBox(height: 24),
              _buildRecentActivity(surfaceColor, dividerColor, textColor, secondaryTextColor),
            ],
          );
        }
      }
    );
  }

  Widget _buildBottomRow(Color surfaceColor, Color dividerColor, Color textColor, Color secondaryTextColor) {
    return LayoutBuilder(
      builder: (context, constraints) {
        if (constraints.maxWidth > 900) {
          return Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(child: _buildThreatDistribution(surfaceColor, dividerColor, textColor, secondaryTextColor)),
              const SizedBox(width: 24),
              Expanded(child: _buildPerformanceMetrics(surfaceColor, dividerColor, textColor, secondaryTextColor)),
            ],
          );
        } else {
          return Column(
            children: [
              _buildThreatDistribution(surfaceColor, dividerColor, textColor, secondaryTextColor),
              const SizedBox(height: 24),
              _buildPerformanceMetrics(surfaceColor, dividerColor, textColor, secondaryTextColor),
            ],
          );
        }
      }
    );
  }

  Widget _buildActivityChart(Color surfaceColor, Color dividerColor, Color textColor, Color secondaryTextColor) {
    return Container(
      height: 400,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: surfaceColor,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: dividerColor),
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [surfaceColor, surfaceColor.withValues(alpha: 0.8)],
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Threat Timeline', style: AppTextStyles.h2.copyWith(color: textColor, fontSize: 18)),
          const SizedBox(height: 32),
          Expanded(
            child: LineChart(
              LineChartData(
                gridData: FlGridData(show: true, drawVerticalLine: false, getDrawingHorizontalLine: (v) => FlLine(color: dividerColor.withValues(alpha: 0.3), strokeWidth: 1)),
                titlesData: FlTitlesData(
                  rightTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                  topTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                  bottomTitles: AxisTitles(sideTitles: SideTitles(showTitles: true, reservedSize: 22, getTitlesWidget: (v, m) => Padding(padding: const EdgeInsets.only(top: 8), child: Text('${v.toInt()}h', style: TextStyle(color: secondaryTextColor, fontSize: 10))))),
                  leftTitles: AxisTitles(sideTitles: SideTitles(showTitles: true, reservedSize: 30, getTitlesWidget: (v, m) => Text(v.toInt().toString(), style: TextStyle(color: secondaryTextColor, fontSize: 10)))),
                ),
                borderData: FlBorderData(show: false),
                lineBarsData: [
                  LineChartBarData(
                    spots: const [FlSpot(0, 2), FlSpot(4, 5), FlSpot(8, 3), FlSpot(12, 8), FlSpot(16, 6), FlSpot(20, 4), FlSpot(24, 7)],
                    isCurved: true,
                    gradient: LinearGradient(colors: [AppColors.primary, AppColors.accentBlue]),
                    barWidth: 4,
                    dotData: const FlDotData(show: false),
                    belowBarData: BarAreaData(show: true, gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [AppColors.primary.withValues(alpha: 0.1), AppColors.primary.withValues(alpha: 0)])),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildThreatDistribution(Color surfaceColor, Color dividerColor, Color textColor, Color secondaryTextColor) {
    final Map<String, dynamic> byType = _stats['by_type'] ?? {};
    final List<PieChartSectionData> sections = [];
    
    if (byType.isEmpty) {
      sections.add(PieChartSectionData(color: Colors.grey.withValues(alpha: 0.2), value: 100, radius: 25, title: ''));
    } else {
      int i = 0;
      final colors = [AppColors.primary, AppColors.accentBlue, AppColors.accentRed, AppColors.accentOrange, AppColors.accentCyan];
      byType.forEach((key, value) {
        sections.add(PieChartSectionData(
          color: colors[i % colors.length],
          value: (value as num).toDouble(),
          radius: 25,
          title: '',
          badgeWidget: _buildPieBadge(key, colors[i % colors.length]),
          badgePositionPercentageOffset: 1.4,
        ));
        i++;
      });
    }

    return Container(
      height: 300,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(color: surfaceColor, borderRadius: BorderRadius.circular(24), border: Border.all(color: dividerColor)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Threat Distribution', style: AppTextStyles.h2.copyWith(color: textColor, fontSize: 18)),
          const SizedBox(height: 20),
          Expanded(
            child: PieChart(
              PieChartData(
                sectionsSpace: 4,
                centerSpaceRadius: 40,
                sections: sections,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildPieBadge(String label, Color color) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(color: color.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(4), border: Border.all(color: color.withValues(alpha: 0.5))),
      child: Text(label.toUpperCase(), style: TextStyle(color: color, fontSize: 8, fontWeight: FontWeight.bold)),
    );
  }

  Widget _buildPerformanceMetrics(Color surfaceColor, Color dividerColor, Color textColor, Color secondaryTextColor) {
    return Container(
      height: 300,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(color: surfaceColor, borderRadius: BorderRadius.circular(24), border: Border.all(color: dividerColor)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('System Performance', style: AppTextStyles.h2.copyWith(color: textColor, fontSize: 18)),
          const SizedBox(height: 32),
          _buildMetricRow('CPU Usage', '12%', 0.12, AppColors.accentBlue),
          const SizedBox(height: 20),
          _buildMetricRow('Memory', '1.4 / 16 GB', 0.08, AppColors.accentPurple),
          const SizedBox(height: 20),
          _buildMetricRow('Network', 'Active', 1.0, AppColors.accentGreen),
        ],
      ),
    );
  }

  Widget _buildMetricRow(String label, String value, double progress, Color color) {
    return Column(
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(label, style: TextStyle(color: AppColors.getTextSecondary(themeManager.isDarkMode), fontSize: 13)),
            Text(value, style: TextStyle(color: AppColors.getTextPrimary(themeManager.isDarkMode), fontWeight: FontWeight.bold, fontSize: 13)),
          ],
        ),
        const SizedBox(height: 8),
        ClipRRect(
          borderRadius: BorderRadius.circular(10),
          child: LinearProgressIndicator(
            value: progress,
            backgroundColor: color.withValues(alpha: 0.1),
            valueColor: AlwaysStoppedAnimation<Color>(color),
            minHeight: 6,
          ),
        ),
      ],
    );
  }

  Widget _buildRecentActivity(Color surfaceColor, Color dividerColor, Color textColor, Color secondaryTextColor) {
    return Container(
      height: 400,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(color: surfaceColor, borderRadius: BorderRadius.circular(24), border: Border.all(color: dividerColor)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('Live Alerts', style: AppTextStyles.h2.copyWith(color: textColor, fontSize: 18)),
              if (_alerts.isNotEmpty) Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(color: AppColors.accentRed.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(6)),
                child: Text('REAL-TIME', style: TextStyle(color: AppColors.accentRed, fontSize: 9, fontWeight: FontWeight.bold)),
              )
            ],
          ),
          const SizedBox(height: 16),
          Expanded(
            child: _alerts.isEmpty 
              ? Center(child: Text('No recent activity', style: TextStyle(color: secondaryTextColor)))
              : ListView.separated(
                  itemCount: _alerts.length,
                  separatorBuilder: (_, __) => Divider(color: dividerColor, height: 24),
                  itemBuilder: (context, index) {
                    final alert = _alerts[index];
                    return _buildAlertTile(alert, textColor, secondaryTextColor);
                  },
                ),
          ),
        ],
      ),
    );
  }

  Widget _buildAlertTile(Map<String, dynamic> alert, Color textColor, Color secondaryTextColor) {
    final type = alert['type'] ?? 'Abuse';
    final score = (alert['score'] ?? 0.0) as num;
    final isHigh = score >= 0.8;

    return Row(
      children: [
        Container(
          padding: const EdgeInsets.all(10),
          decoration: BoxDecoration(
            color: (isHigh ? AppColors.accentRed : AppColors.accentOrange).withValues(alpha: 0.1),
            shape: BoxShape.circle,
          ),
          child: Icon(
            isHigh ? Icons.gavel_rounded : Icons.warning_amber_rounded, 
            color: isHigh ? AppColors.accentRed : AppColors.accentOrange, 
            size: 18
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(type, style: TextStyle(color: textColor, fontWeight: FontWeight.bold, fontSize: 13)),
              Text(alert['text'] ?? 'Potential abuse detected', maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(color: secondaryTextColor, fontSize: 11)),
            ],
          ),
        ),
        const SizedBox(width: 8),
        Text('${(score * 100).toInt()}%', style: TextStyle(color: isHigh ? AppColors.accentRed : secondaryTextColor, fontWeight: FontWeight.bold, fontSize: 12)),
      ],
    );
  }
}
