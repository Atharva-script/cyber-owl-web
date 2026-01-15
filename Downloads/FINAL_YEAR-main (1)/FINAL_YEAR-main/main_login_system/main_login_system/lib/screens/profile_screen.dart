import 'dart:io';
import 'package:flutter/material.dart';
import 'login_screen.dart';
import 'package:image_picker/image_picker.dart';
import '../theme/app_colors.dart';
import '../theme/app_text_styles.dart';
import '../theme/theme_manager.dart';
import '../services/auth_service.dart';
import '../data/countries.dart';

class ProfileScreen extends StatefulWidget {
  final VoidCallback? onBack;
  const ProfileScreen({super.key, this.onBack});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _phoneController = TextEditingController();
  final _countryController = TextEditingController();
  final _ageController = TextEditingController();
  final _parentEmailController = TextEditingController();

  bool _isLoading = true;
  bool _isSaving = false;
  Map<String, dynamic>? _userData;
  File? _imageFile;
  final _picker = ImagePicker();

  @override
  void initState() {
    super.initState();
    _loadUserData();
  }

  Future<void> _loadUserData() async {
    try {
      // 1. Try Local First (Instant)
      final localData = await AuthService.getLocalUser();
      if (localData != null) {
        _populateFields(localData);
      }

      // 2. Then Fetch Fresh from Server
      final token = await AuthService.getToken();
      if (token != null) {
        final data = await AuthService.getCurrentUser(token);
        if (mounted) {
          _populateFields(data);
        }
      } else {
        if (mounted) setState(() => _isLoading = false);
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        // Only show error if we have no data at all
        if (_userData == null) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('Error loading profile: $e')),
          );
        }
      }
    }
  }

  void _populateFields(Map<String, dynamic> data) {
    setState(() {
      _userData = data;
      _nameController.text = data['name'] ?? '';
      _phoneController.text = data['phone'] ?? '';
      _countryController.text = data['country'] ?? '';
      _ageController.text = data['age'] ?? '';
      _parentEmailController.text = data['parent_email'] ?? '';
      _isLoading = false;
    });
  }

  Future<void> _pickImage() async {
    final pickedFile = await _picker.pickImage(source: ImageSource.gallery);
    if (pickedFile != null) {
      setState(() {
        _imageFile = File(pickedFile.path);
      });
      _uploadPhoto();
    }
  }

  Future<void> _uploadPhoto() async {
    if (_imageFile == null) return;

    try {
      final token = await AuthService.getToken();
      if (token != null) {
        final result =
            await AuthService.uploadProfilePhoto(token, _imageFile!.path);
        setState(() {
          _userData?['profile_pic'] = result['photo_url'];
        });
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Photo updated successfully')),
          );
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error uploading photo: $e')),
        );
      }
    }
  }

  Future<void> _saveProfile() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isSaving = true);
    try {
      final token = await AuthService.getToken();
      if (token != null) {
        final data = {
          'name': _nameController.text,
          'phone': _phoneController.text,
          'country': _countryController.text,
          'age': _ageController.text,
          'parent_email': _parentEmailController.text,
        };
        await AuthService.updateProfile(token, data);
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Profile updated successfully')),
          );
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error saving profile: $e')),
        );
      }
    } finally {
      if (mounted) setState(() => _isSaving = false);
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
          body: _isLoading
              ? const Center(child: CircularProgressIndicator())
              : SingleChildScrollView(
                  padding: const EdgeInsets.all(32),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          IconButton(
                            onPressed: widget.onBack ?? () {},
                            icon: Icon(Icons.arrow_back_rounded,
                                color: textColor),
                          ),
                          const SizedBox(width: 8),
                          Text('Profile Settings',
                              style:
                                  AppTextStyles.h1.copyWith(color: textColor)),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Text(
                          'Manage your account settings and personal information',
                          style: AppTextStyles.subBody
                              .copyWith(color: secondaryTextColor)),
                      const SizedBox(height: 32),
                      Column(
                        children: [
                          _buildProfileHeader(
                              textColor: textColor,
                              secondaryTextColor: secondaryTextColor,
                              surfaceColor: surfaceColor,
                              dividerColor: dividerColor,
                              backgroundColor: backgroundColor),
                          const SizedBox(height: 24),
                          _buildProfileForm(
                              textColor: textColor,
                              secondaryTextColor: secondaryTextColor,
                              surfaceColor: surfaceColor,
                              dividerColor: dividerColor,
                              backgroundColor: backgroundColor),
                          const SizedBox(height: 32),
                          _buildAppInfoCard(
                              textColor: textColor,
                              secondaryTextColor: secondaryTextColor,
                              surfaceColor: surfaceColor,
                              dividerColor: dividerColor),
                        ],
                      ),
                    ],
                  ),
                ),
        );
      },
    );
  }

  Widget _buildProfileHeader({
    required Color textColor,
    required Color secondaryTextColor,
    required Color surfaceColor,
    required Color dividerColor,
    required Color backgroundColor,
  }) {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: surfaceColor,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: dividerColor),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.03),
            blurRadius: 20,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Row(
        children: [
          Stack(
            children: [
              Container(
                width: 90,
                height: 90,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  border: Border.all(color: AppColors.primary, width: 2),
                ),
                child: CircleAvatar(
                  radius: 43,
                  backgroundColor: backgroundColor,
                  backgroundImage: _imageFile != null
                      ? FileImage(_imageFile!)
                      : (_userData?['profile_pic'] != null
                          ? NetworkImage(_userData!['profile_pic']
                                      .startsWith('http')
                                  ? _userData!['profile_pic'] // Google/External
                                  : 'http://127.0.0.1:5000/${_userData!['profile_pic']}') // Local (Future proof)
                              as ImageProvider
                          : null),
                  child: _imageFile == null && _userData?['profile_pic'] == null
                      ? Icon(Icons.person, size: 40, color: secondaryTextColor)
                      : null,
                ),
              ),
              Positioned(
                bottom: 0,
                right: 0,
                child: GestureDetector(
                  onTap: _pickImage,
                  child: Container(
                    padding: const EdgeInsets.all(6),
                    decoration: const BoxDecoration(
                      color: AppColors.primary,
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(Icons.camera_alt,
                        color: Colors.white, size: 14),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(width: 20),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  _userData?['name'] ?? 'Guest User',
                  style: AppTextStyles.h2.copyWith(color: textColor),
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 4),
                Text(
                  _userData?['email'] ?? '',
                  style:
                      AppTextStyles.subBody.copyWith(color: secondaryTextColor),
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 8),
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: AppColors.primary.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: const Text(
                    'PRO MEMBER',
                    style: TextStyle(
                      color: AppColors.primary,
                      fontSize: 10,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 1,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildProfileForm({
    required Color textColor,
    required Color secondaryTextColor,
    required Color surfaceColor,
    required Color dividerColor,
    required Color backgroundColor,
  }) {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: surfaceColor,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: dividerColor),
      ),
      child: Form(
        key: _formKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Account Information',
                style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    color: textColor)),
            const SizedBox(height: 24),
            Row(
              children: [
                Expanded(
                  child: _buildField(
                      'Full Name', _nameController, Icons.person_outline,
                      textColor: textColor,
                      secondaryTextColor: secondaryTextColor,
                      backgroundColor: backgroundColor),
                ),
                const SizedBox(width: 20),
                Expanded(
                  child: _buildField(
                      'Phone', _phoneController, Icons.phone_outlined,
                      textColor: textColor,
                      secondaryTextColor: secondaryTextColor,
                      backgroundColor: backgroundColor, validator: (value) {
                    if (value == null || value.isEmpty) return null; // Optional
                    // Regex: exactly 10 digits
                    if (!RegExp(r'^\d{10}$').hasMatch(value)) {
                      return 'Enter valid 10-digit number';
                    }
                    return null;
                  }),
                ),
              ],
            ),
            const SizedBox(height: 20),
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Country',
                          style: AppTextStyles.subBody.copyWith(
                              fontWeight: FontWeight.w600,
                              color: secondaryTextColor)),
                      const SizedBox(height: 8),
                      DropdownButtonFormField<String>(
                        initialValue: _countryController.text.isNotEmpty &&
                                kCountries.contains(_countryController.text)
                            ? _countryController.text
                            : null,
                        items: kCountries
                            .map((e) => DropdownMenuItem(
                                  value: e,
                                  child: Text(e,
                                      style: AppTextStyles.body
                                          .copyWith(color: textColor)),
                                ))
                            .toList(),
                        onChanged: (val) {
                          if (val != null) {
                            setState(() => _countryController.text = val);
                          }
                        },
                        isExpanded: true,
                        decoration: InputDecoration(
                          prefixIcon: Icon(Icons.public_outlined,
                              color: secondaryTextColor, size: 20),
                          filled: true,
                          fillColor: backgroundColor.withValues(alpha: 0.5),
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(12),
                            borderSide: BorderSide.none,
                          ),
                          contentPadding: const EdgeInsets.symmetric(
                              horizontal: 16, vertical: 16),
                        ),
                        dropdownColor: surfaceColor,
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 20),
                Expanded(
                  child: _buildField(
                      'Age', _ageController, Icons.calendar_today_outlined,
                      textColor: textColor,
                      secondaryTextColor: secondaryTextColor,
                      backgroundColor: backgroundColor),
                ),
              ],
            ),
            const SizedBox(height: 20),
            _buildField(
                'Parent Email', _parentEmailController, Icons.email_outlined,
                textColor: textColor,
                secondaryTextColor: secondaryTextColor,
                backgroundColor: backgroundColor, validator: (value) {
              if (value == null || value.isEmpty) return null; // Optional
              if (!value.contains('@') || !value.contains('.')) {
                return 'Enter valid email address';
              }
              return null;
            }),
            const SizedBox(height: 32),
            SizedBox(
              width: double.infinity,
              height: 56,
              child: ElevatedButton(
                onPressed: _isSaving ? null : _saveProfile,
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.primary,
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16),
                  ),
                  elevation: 0,
                ),
                child: _isSaving
                    ? const CircularProgressIndicator(color: Colors.white)
                    : const Text('Save Changes',
                        style: TextStyle(
                            fontSize: 16, fontWeight: FontWeight.bold)),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _logout() async {
    try {
      final token = await AuthService.getToken();
      if (token != null) {
        await AuthService.logout(token);
      }
      if (mounted) {
        Navigator.of(context).pushAndRemoveUntil(
          MaterialPageRoute(builder: (context) => const LoginScreen()),
          (route) => false,
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error logging out: $e')),
        );
      }
    }
  }

  Widget _buildAppInfoCard({
    required Color textColor,
    required Color secondaryTextColor,
    required Color surfaceColor,
    required Color dividerColor,
  }) {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: surfaceColor,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: dividerColor),
      ),
      child: SizedBox(
        width: double.infinity,
        child: TextButton(
          onPressed: _showDeleteConfirmationWithSecretCode,
          style: TextButton.styleFrom(
            foregroundColor: AppColors.accentRed,
            padding: const EdgeInsets.symmetric(vertical: 16),
          ),
          child: const Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.delete_forever_rounded, size: 20),
              SizedBox(width: 8),
              Text('Delete Account',
                  style: TextStyle(fontWeight: FontWeight.bold)),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildInfoRow(IconData icon, String label, String value,
      {required Color textColor, required Color secondaryTextColor}) {
    return Row(
      children: [
        Icon(icon, size: 18, color: secondaryTextColor),
        const SizedBox(width: 12),
        Text(label,
            style: AppTextStyles.subBody.copyWith(color: secondaryTextColor)),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            value,
            style: AppTextStyles.body
                .copyWith(fontWeight: FontWeight.w600, color: textColor),
            textAlign: TextAlign.right,
            overflow: TextOverflow.ellipsis,
          ),
        ),
      ],
    );
  }

  Widget _buildField(
      String label, TextEditingController controller, IconData icon,
      {required Color textColor,
      required Color secondaryTextColor,
      required Color backgroundColor,
      String? Function(String?)? validator}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label,
            style: AppTextStyles.subBody.copyWith(
                fontWeight: FontWeight.w600, color: secondaryTextColor)),
        const SizedBox(height: 8),
        TextFormField(
          controller: controller,
          validator: validator,
          autovalidateMode: AutovalidateMode.onUserInteraction,
          style: AppTextStyles.body.copyWith(color: textColor),
          decoration: InputDecoration(
            prefixIcon: Icon(icon, color: secondaryTextColor, size: 20),
            filled: true,
            fillColor: backgroundColor.withValues(alpha: 0.5),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide.none,
            ),
            errorStyle: const TextStyle(color: AppColors.accentRed),
            contentPadding:
                const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
          ),
        ),
      ],
    );
  }

  void _showDeleteConfirmationWithSecretCode() {
    final secretCodeController = TextEditingController();
    bool isProcessing = false;

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => StatefulBuilder(
        builder: (context, setState) => AlertDialog(
          backgroundColor: AppColors.getSurface(themeManager.isDarkMode),
          title: const Text('Permanent Deletion',
              style: TextStyle(color: AppColors.accentRed)),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Text(
                'This action is irreversible. Your account and all data will be permanently deleted from our servers.\n\nEnter your Secret Code to confirm.',
                style: TextStyle(fontSize: 14),
              ),
              const SizedBox(height: 20),
              TextField(
                controller: secretCodeController,
                obscureText: true,
                decoration: const InputDecoration(
                  labelText: 'Secret Code',
                  border: OutlineInputBorder(),
                  prefixIcon: Icon(Icons.lock_outline),
                ),
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed:
                  isProcessing ? null : () => Navigator.of(context).pop(),
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: isProcessing
                  ? null
                  : () async {
                      if (secretCodeController.text.isEmpty) return;
                      setState(() => isProcessing = true);
                      try {
                        await AuthService.deleteAccount(
                            secretCodeController.text);
                        if (context.mounted) {
                          Navigator.of(context).pop(); // Close dialog
                          // Navigate to Login
                          Navigator.of(context).pushAndRemoveUntil(
                            MaterialPageRoute(
                                builder: (context) => const LoginScreen()),
                            (route) => false,
                          );
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text('Account permanently deleted'),
                              backgroundColor: AppColors.accentRed,
                            ),
                          );
                        }
                      } catch (e) {
                        setState(() => isProcessing = false);
                        if (context.mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                                content: Text(e
                                    .toString()
                                    .replaceAll('Exception: ', ''))),
                          );
                        }
                      }
                    },
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.accentRed,
                foregroundColor: Colors.white,
              ),
              child: isProcessing
                  ? const SizedBox(
                      width: 20,
                      height: 20,
                      child: CircularProgressIndicator(
                          strokeWidth: 2, color: Colors.white))
                  : const Text('Confirm Delete'),
            ),
          ],
        ),
      ),
    );
  }
}
