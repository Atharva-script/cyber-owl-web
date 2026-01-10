const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({}, { strict: false });
const User = mongoose.model('User', userSchema);

const clearAllData = async () => {
    try {
        const uri = 'mongodb://localhost:27017/cyber-owl';
        console.log('Connecting to:', uri);
        await mongoose.connect(uri);
        console.log('MongoDB Connected');

        // Delete all users
        const result = await User.deleteMany({});

        console.log(`Deleted ${result.deletedCount} users.`);

        // Also clear the user-dump.txt file to reflect current state
        const fs = require('fs');
        fs.writeFileSync('user-dump.txt', '[]');
        console.log('Cleared user-dump.txt');

        process.exit(0);
    } catch (error) {
        console.error('Error clearing data:', error);
        process.exit(1);
    }
};

clearAllData();
