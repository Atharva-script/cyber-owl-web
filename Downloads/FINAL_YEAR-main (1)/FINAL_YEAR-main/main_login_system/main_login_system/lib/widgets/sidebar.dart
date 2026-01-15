import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_text_styles.dart';
import '../theme/theme_manager.dart';
import '../models/sidebar_item.dart';
import 'toxi_guard_logo.dart';

class Sidebar extends StatefulWidget {
  final int selectedIndex;
  final Function(int) onItemSelected;
  final Function(bool)? onHoverChanged;

  const Sidebar({
    super.key,
    required this.selectedIndex,
    required this.onItemSelected,
    this.onHoverChanged,
  });

  @override
  State<Sidebar> createState() => _SidebarState();
}

class _SidebarState extends State<Sidebar> with SingleTickerProviderStateMixin {
  bool _isExpanded = false;
  int? _activeHoverIndex;

  // Reduced collapsed width for sleek look, expanded for full content
  final double _collapsedWidth = 90.0;
  final double _expandedWidth = 250.0;

  final List<SidebarItem> _mainItems = [
    const SidebarItem(
        icon: Icons.dashboard_outlined,
        title: 'Dashboard',
        color: AppColors.accentBlue),
    const SidebarItem(
        icon: Icons.gavel_rounded,
        title: 'Rules',
        color: AppColors.accentGreen),
    const SidebarItem(
        icon: Icons.history_rounded,
        title: 'History',
        color: AppColors.accentBlue),
    const SidebarItem(
        icon: Icons.monitor_heart_outlined,
        title: 'Live Monitor',
        color: AppColors.accentPink),
    const SidebarItem(
        icon: Icons.person_outline_rounded,
        title: 'Profile',
        color: AppColors.accentIndigo),
    const SidebarItem(
        icon: Icons.settings_outlined,
        title: 'Settings',
        color: AppColors.accentTeal),
    const SidebarItem(
        icon: Icons.info_outline_rounded,
        title: 'About',
        color: AppColors.accentCyan),
  ];

  final List<SidebarItem> _bottomItems = [
    const SidebarItem(
        icon: Icons.logout_rounded,
        title: 'Logout',
        color: AppColors.accentRed),
  ];

  @override
  Widget build(BuildContext context) {
    final isDark = themeManager.isDarkMode;

    final sidebarBg = AppColors.getSidebarBackground(isDark);
    final textColor = AppColors.getTextPrimary(isDark);
    final secondaryTextColor = AppColors.getTextSecondary(isDark);

    return MouseRegion(
      onEnter: (_) {
        setState(() => _isExpanded = true);
        widget.onHoverChanged?.call(true);
      },
      onExit: (_) {
        setState(() => _isExpanded = false);
        widget.onHoverChanged?.call(false);
      },
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 300),
        curve: Curves.easeInOutCubicEmphasized,
        width: _isExpanded ? _expandedWidth : _collapsedWidth,
        height: double.infinity,
        decoration: BoxDecoration(
          color: sidebarBg,
          border: Border(
            right: BorderSide(
                color: isDark ? Colors.white.withOpacity(0.1) : Colors.black.withOpacity(0.05), width: 1),
          ),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.2),
              blurRadius: 15,
              offset: const Offset(5, 0),
            ),
          ],
        ),
        child: Column(
          children: [
            const SizedBox(height: 24), // Simple top padding
            Expanded(
              child: ScrollConfiguration(
                behavior:
                    ScrollConfiguration.of(context).copyWith(scrollbars: false),
                child: SingleChildScrollView(
                  physics: const NeverScrollableScrollPhysics(),
                  clipBehavior: Clip.none,
                  padding: const EdgeInsets.only(bottom: 60),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      LayoutBuilder(
                        builder: (context, constraints) =>
                            _buildHeader(textColor, constraints),
                      ),
                      const SizedBox(
                          height: 45), // 45px Space between logo and menu
                      ..._mainItems.asMap().entries.expand(
                            (e) => [
                              _buildMenuItem(e.value,
                                  index: e.key,
                                  textColor: textColor,
                                  secondaryTextColor: secondaryTextColor,
                                  isDark: isDark),
                              if (e.key < _mainItems.length - 1)
                                const SizedBox(height: 8),
                            ],
                          ),
                      const SizedBox(height: 8),
                      ..._bottomItems.asMap().entries.map((e) => _buildMenuItem(
                          e.value,
                          index: _mainItems.length + e.key,
                          textColor: textColor,
                          secondaryTextColor: secondaryTextColor,
                          isDark: isDark)),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMenuItem(SidebarItem item,
      {required int index,
      required Color textColor,
      required Color secondaryTextColor,
      required bool isDark}) {
    // Accept isDark
    final bool isSelected = widget.selectedIndex == index;
    // Always use the item's color for the selected state (icon & text)
    final Color activeColor = item.color ?? AppColors.primary;
    Color iconColor = isSelected ? activeColor : textColor;

    if (!isSelected && item.title == 'Search') {
      iconColor = textColor;
    }

    Widget content = AnimatedContainer(
      duration: const Duration(milliseconds: 300),
      curve: Curves.easeOutQuart,
      decoration: const BoxDecoration(
        color: Colors.transparent,
      ),
      // Removed hardcoded padding to ensure alignment with header
      padding: const EdgeInsets.only(top: 12, bottom: 12),
      alignment: Alignment.centerLeft,
      child: LayoutBuilder(
        builder: (context, constraints) {
          // Calculate available width for the icon box to match header alignment
          // Clamp to constraints.maxWidth to prevent overflow
          final double iconBoxWidth =
              (_collapsedWidth).clamp(0.0, constraints.maxWidth);

          Widget innerContent = ClipRect(
            child: Row(
              // Remove min size to allow Expanded to work properly
              children: [
                // Fixed width container to center the icon exactly like the logo
                SizedBox(
                  width: iconBoxWidth,
                  child: Center(
                    child: AnimatedScale(
                      duration: const Duration(milliseconds: 300),
                      curve: Curves.easeOutQuart,
                      scale: _activeHoverIndex == index ? 1.05 : 1.0,
                      child: Icon(
                        item.icon,
                        // Icon color remains intact even when selected
                        color: iconColor,
                        size: 26,
                      ),
                    ),
                  ),
                ),
                Expanded(
                  child: AnimatedOpacity(
                    duration: const Duration(milliseconds: 200),
                    opacity: _isExpanded ? 1.0 : 0.0,
                    child: Row(
                      children: [
                        Expanded(
                          child: Padding(
                            padding: const EdgeInsets.only(right: 8.0),
                            child: Text(
                              item.title,
                              style: AppTextStyles.body.copyWith(
                                // Text color: Active Color in selected, Secondary otherwise
                                color: isSelected
                                    ? activeColor
                                    : secondaryTextColor,
                                fontWeight: isSelected
                                    ? FontWeight.w600
                                    : FontWeight.normal,
                                fontSize: 16,
                              ),
                              maxLines: 1,
                              overflow: TextOverflow.clip,
                              softWrap: false,
                            ),
                          ),
                        ),
                        if (item.title == 'Search')
                          Container(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 6, vertical: 2),
                            decoration: BoxDecoration(
                              color: Colors.white.withValues(alpha: 0.1),
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: const Text('⌘ F',
                                style: TextStyle(
                                    color: Colors.white, fontSize: 10)),
                          ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          );
          return innerContent;
        },
      ),
    );

    return Stack(
      clipBehavior: Clip.none,
      children: [
        Positioned(
          right: 0,
          top: 8,
          bottom: 8,
          left: 12,
          child: AnimatedOpacity(
            duration: const Duration(milliseconds: 400),
            curve: Curves.easeOutQuart,
            opacity: isSelected ? 1.0 : 0.0,
            child: Container(
              decoration: BoxDecoration(
                // Use a subtle transparent wash of the active color for the background pill
                color: activeColor.withValues(alpha: 0.15),
                borderRadius: BorderRadius.circular(12),
              ),
            ),
          ),
        ),

        Container(
          margin: const EdgeInsets.symmetric(vertical: 8),
          padding: EdgeInsets.zero,
          child: MouseRegion(
            onEnter: (_) => setState(() => _activeHoverIndex = index),
            onExit: (_) => setState(() => _activeHoverIndex = null),
            child: Column(
              children: [
                GestureDetector(
                  onTap: () => widget.onItemSelected(index),
                  child: MouseRegion(
                    cursor: SystemMouseCursors.click,
                    child: content,
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildHeader(Color textColor, BoxConstraints constraints) {
    // Determine logo size: match search box height (roughly 40-45)
    const double logoSize = 45.0;

    // Calculate available width for the logo box to match menu alignment
    final double logoBoxWidth =
        (_collapsedWidth).clamp(0.0, constraints.maxWidth);

    return Container(
      // Align with TopBar Search Box (starts at 8px top padding)
      padding: const EdgeInsets.only(top: 10.0),
      child: Row(
        children: [
          // Fixed width container to center the logo exactly like menu icons
          SizedBox(
            width: logoBoxWidth,
            child: Center(
              child: Transform.scale(
                scale: 1.8, 
                child: const ToxiGuardLogo(
                  size: logoSize,
                  animate: false, 
                ),
              ),
            ),
          ),
          Expanded(
            child: AnimatedOpacity(
              duration: const Duration(milliseconds: 200),
              opacity: _isExpanded ? 1.0 : 0.0,
              child: Padding(
                padding: const EdgeInsets.only(right: 8.0),
                child: Transform.translate(
                  offset: const Offset(-25, 0), // Reduce gap significantly
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      RichText(
                        text: TextSpan(
                          style: TextStyle(
                            fontSize: 20,
                            color: textColor,
                            height: 1.0,
                            letterSpacing: 0.5,
                          ),
                          children: const [
                            TextSpan(
                              text: 'CYBER ',
                              style: TextStyle(fontWeight: FontWeight.w900),
                            ),
                            TextSpan(
                              text: 'OWL',
                              style: TextStyle(fontWeight: FontWeight.w300),
                            ),
                          ],
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.clip,
                      ),
                      const SizedBox(height: 2),
                      Text(
                        'The silent eyes that\ncapture & listens everything',
                        style: TextStyle(
                          fontSize: 9,
                          color: textColor.withValues(alpha: 0.6),
                          fontWeight: FontWeight.w400,
                          height: 1.1,
                        ),
                        maxLines: 2,
                        overflow: TextOverflow.clip,
                        softWrap: false,
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _RailConnectionPainter extends CustomPainter {
  final Color color;
  final bool isTop;

  _RailConnectionPainter({required this.color, this.isTop = true});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.fill;

    final path = Path();
    final w = size.width;
    final h = size.height;

    if (isTop) {
      path.moveTo(w, 0);
      path.lineTo(w, h);
      path.lineTo(0, h);
      path.arcToPoint(
        Offset(w, 0),
        radius: Radius.circular(w),
        clockwise: false,
      );
    } else {
      path.moveTo(w, h);
      path.lineTo(w, 0);
      path.lineTo(0, 0);
      path.arcToPoint(
        Offset(w, h),
        radius: Radius.circular(w),
        clockwise: true,
      );
    }

    path.close();
    canvas.drawPath(path, paint);
  }

  @override
  bool shouldRepaint(covariant _RailConnectionPainter oldDelegate) =>
      color != oldDelegate.color;
}
