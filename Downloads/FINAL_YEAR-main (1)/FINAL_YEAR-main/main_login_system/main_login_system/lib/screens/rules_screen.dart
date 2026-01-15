import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../theme/app_colors.dart';
import '../theme/app_text_styles.dart';
import '../theme/theme_manager.dart';
import '../widgets/top_bar.dart';

class RulesScreen extends StatefulWidget {
  final bool isExpanded;
  final Function(int)? onNavigate;
  const RulesScreen({super.key, this.isExpanded = false, this.onNavigate});

  @override
  State<RulesScreen> createState() => _RulesScreenState();
}

class _RulesScreenState extends State<RulesScreen> {
  Map<String, bool> _ruleStates = {
    'profanity': true,
    'sensitive': true,
    'spam': false,
    'email_notif': true,
    'desktop_popup': true,
  };

  @override
  void initState() {
    super.initState();
    _loadRules();
  }

  Future<void> _loadRules() async {
    final prefs = await SharedPreferences.getInstance();
    setState(() {
      _ruleStates = {
        'profanity': prefs.getBool('rule_profanity') ?? true,
        'sensitive': prefs.getBool('rule_sensitive') ?? true,
        'spam': prefs.getBool('rule_spam') ?? false,
        'email_notif': prefs.getBool('rule_email_notif') ?? true,
        'desktop_popup': prefs.getBool('rule_desktop_popup') ?? true,
      };
    });
  }

  Future<void> _toggleRule(String key, bool value) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('rule_$key', value);
    setState(() {
      _ruleStates[key] = value;
    });
    
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Rule updated: ${key.replaceAll('_', ' ').toUpperCase()}'),
          duration: const Duration(seconds: 1),
          behavior: SnackBarBehavior.floating,
          width: 300,
        ),
      );
    }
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
                onProfileTap: () {
                  widget.onNavigate?.call(4);
                },
                onRefresh: () {
                  _loadRules();
                },
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.all(32),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Monitoring Rules',
                          style: AppTextStyles.h1.copyWith(color: textColor)),
                      const SizedBox(height: 8),
                      Text('Define and manage security detection policies',
                          style: AppTextStyles.subBody
                              .copyWith(color: secondaryTextColor)),
                      const SizedBox(height: 32),
                      _buildRuleGroup(
                          'Content Filtering',
                          [
                            _buildRuleItem('Profanity Filter',
                                'Blocks extreme abusive language', 'profanity',
                                textColor: textColor,
                                secondaryTextColor: secondaryTextColor),
                            _buildRuleItem('Sensitive Content',
                                'Detects and flags nudity or restricted media', 'sensitive',
                                textColor: textColor,
                                secondaryTextColor: secondaryTextColor),
                            _buildRuleItem('Spam Protection',
                                'Identifies repetitive or bot-like messages', 'spam',
                                textColor: textColor,
                                secondaryTextColor: secondaryTextColor),
                          ],
                          textColor: textColor,
                          surfaceColor: surfaceColor,
                          dividerColor: dividerColor),
                      const SizedBox(height: 24),
                      _buildRuleGroup(
                          'System Alerts',
                          [
                            _buildRuleItem(
                                'Email Notifications',
                                'Send alerts to parent email on high-risk detections',
                                'email_notif',
                                textColor: textColor,
                                secondaryTextColor: secondaryTextColor),
                            _buildRuleItem(
                                'Desktop Popups',
                                'Show immediate warnings on the monitoring device',
                                'desktop_popup',
                                textColor: textColor,
                                secondaryTextColor: secondaryTextColor),
                          ],
                          textColor: textColor,
                          surfaceColor: surfaceColor,
                          dividerColor: dividerColor),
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

  Widget _buildRuleGroup(String title, List<Widget> rules,
      {required Color textColor,
      required Color surfaceColor,
      required Color dividerColor}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title,
            style: TextStyle(
                fontSize: 18, fontWeight: FontWeight.bold, color: textColor)),
        const SizedBox(height: 16),
        Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: surfaceColor,
            borderRadius: BorderRadius.circular(24),
            border: Border.all(color: dividerColor),
          ),
          child: Column(
            children: rules,
          ),
        ),
      ],
    );
  }

  Widget _buildRuleItem(String title, String description, String ruleKey,
      {required Color textColor, required Color secondaryTextColor}) {
    return ListTile(
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      title: Text(title,
          style: AppTextStyles.body
              .copyWith(fontWeight: FontWeight.w600, color: textColor)),
      subtitle: Text(description,
          style: AppTextStyles.subBody.copyWith(color: secondaryTextColor)),
      trailing: Switch(
        value: _ruleStates[ruleKey] ?? false,
        onChanged: (val) => _toggleRule(ruleKey, val),
        activeTrackColor: AppColors.primary.withValues(alpha: 0.5),
        activeColor: AppColors.primary,
      ),
    );
  }
}
