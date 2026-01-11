const mongoose = require('mongoose');

// Define Schema inline
const userSchema = new mongoose.Schema({
    name: { type: String },
    email: { type: String },
    password: { type: String },
    avatar: { type: String },
});

// Use existing collection name 'users' (mongoose defaults to lowercase plural)
const User = mongoose.model('User', userSchema);

const clearAvatars = async () => {
    try {
        const uri = 'mongodb://localhost:27017/cyber-owl';
        console.log('Connecting to:', uri);
        await mongoose.connect(uri);
        console.log('MongoDB Connected');

        // Update all users
        const result = await User.updateMany({}, { $set: { avatar: '' } });

        console.log(`Cleared avatars for ${result.modifiedCount} users.`);
        process.exit(0);
    } catch (error) {
        console.error('Error clearing avatars:', error);
        process.exit(1);
    }
};

clearAvatars();
