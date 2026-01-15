import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_text_styles.dart';
import '../theme/theme_manager.dart';
import '../services/dashboard_service.dart';
import '../widgets/top_bar.dart';

class HistoryScreen extends StatefulWidget {
  final bool isExpanded;
  final Function(int)? onNavigate;
  const HistoryScreen({super.key, this.isExpanded = false, this.onNavigate});

  @override
  State<HistoryScreen> createState() => _HistoryScreenState();
}

class _HistoryScreenState extends State<HistoryScreen> {
  List<dynamic> _allAlerts = [];
  List<dynamic> _filteredAlerts = [];
  bool _isLoading = true;
  String _searchQuery = '';

  @override
  void initState() {
    super.initState();
    _fetchHistory();
  }

  Future<void> _fetchHistory() async {
    setState(() => _isLoading = true);
    final alerts = await DashboardService.getAlerts();
    if (mounted) {
      setState(() {
        _allAlerts = alerts;
        _filteredAlerts = _filterAlerts(alerts, _searchQuery);
        _isLoading = false;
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
      _filteredAlerts = _filterAlerts(_allAlerts, query);
    });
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

        return Scaffold(
          backgroundColor: backgroundColor,
          body: Column(
            children: [
              TopBar(
                isExpanded: widget.isExpanded,
                onRefresh: _fetchHistory,
                onSearch: _onSearch,
                onProfileTap: () {
                  widget.onNavigate?.call(4);
                },
              ),
              Expanded(
                child: _isLoading 
                  ? const Center(child: CircularProgressIndicator())
                  : Padding(
                      padding: const EdgeInsets.all(32),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text('Analysis History', style: AppTextStyles.h1.copyWith(color: textColor)),
                                  const SizedBox(height: 8),
                                  Text('Review all past security detections and alerts', style: AppTextStyles.subBody.copyWith(color: secondaryTextColor)),
                                ],
                              ),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                                decoration: BoxDecoration(
                                  color: AppColors.accentBlue.withValues(alpha: 0.1),
                                  borderRadius: BorderRadius.circular(12),
                                  border: Border.all(color: AppColors.accentBlue.withValues(alpha: 0.2)),
                                ),
                                child: Text('Total: ${_filteredAlerts.length}', style: TextStyle(color: AppColors.accentBlue, fontWeight: FontWeight.bold)),
                              ),
                            ],
                          ),
                          const SizedBox(height: 32),
                          Expanded(
                            child: _filteredAlerts.isEmpty 
                              ? _buildEmptyState(secondaryTextColor)
                              : _buildHistoryList(surfaceColor, dividerColor, textColor, secondaryTextColor),
                          ),
                        ],
                      ),
                    ),
              ),
            ],
          ),
        );
      }
    );
  }

  Widget _buildEmptyState(Color secondaryTextColor) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.history_rounded, size: 80, color: secondaryTextColor.withValues(alpha: 0.2)),
          const SizedBox(height: 16),
          Text(_searchQuery.isEmpty ? 'No detection history found' : 'No matching alerts found', style: TextStyle(color: secondaryTextColor, fontSize: 16)),
        ],
      ),
    );
  }

  Widget _buildHistoryList(Color surfaceColor, Color dividerColor, Color textColor, Color secondaryTextColor) {
    return Container(
      decoration: BoxDecoration(
        color: surfaceColor,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: dividerColor),
      ),
      clipBehavior: Clip.antiAlias,
      child: ListView.separated(
        padding: const EdgeInsets.all(0),
        itemCount: _filteredAlerts.length,
        separatorBuilder: (context, index) => Divider(color: dividerColor, height: 1),
        itemBuilder: (context, index) {
          final alert = _filteredAlerts[index];
          final score = (alert['score'] ?? 0.0) as num;
          final isHigh = score >= 0.8;
          final timestamp = alert['timestamp'] ?? 'Recently';
          
          return ListTile(
            contentPadding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
            leading: Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: (isHigh ? AppColors.accentRed : AppColors.accentOrange).withValues(alpha: 0.1),
                shape: BoxShape.circle,
              ),
              child: Icon(
                isHigh ? Icons.gavel_rounded : Icons.warning_amber_rounded,
                color: isHigh ? AppColors.accentRed : AppColors.accentOrange,
                size: 24,
              ),
            ),
            title: Row(
              children: [
                Text(alert['type'] ?? 'Suspected Abuse', style: TextStyle(color: textColor, fontWeight: FontWeight.bold, fontSize: 16)),
                const SizedBox(width: 12),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                  decoration: BoxDecoration(
                    color: (isHigh ? AppColors.accentRed : AppColors.accentOrange).withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    isHigh ? 'CRITICAL' : 'WARNING',
                    style: TextStyle(color: isHigh ? AppColors.accentRed : AppColors.accentOrange, fontSize: 10, fontWeight: FontWeight.bold),
                  ),
                ),
              ],
            ),
            subtitle: Padding(
              padding: const EdgeInsets.only(top: 4),
              child: Text(
                alert['text'] ?? 'Potential abusive content detected during monitoring.',
                style: TextStyle(color: secondaryTextColor, fontSize: 14),
              ),
            ),
            trailing: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text('${(score * 100).toInt()}% Confidence', style: TextStyle(color: isHigh ? AppColors.accentRed : textColor, fontWeight: FontWeight.bold)),
                const SizedBox(height: 4),
                Text(timestamp, style: TextStyle(color: secondaryTextColor, fontSize: 12)),
              ],
            ),
          );
        },
      ),
    );
  }
}
