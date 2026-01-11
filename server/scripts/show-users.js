const mongoose = require('mongoose');
const fs = require('fs');

const userSchema = new mongoose.Schema({}, { strict: false });
const User = mongoose.model('User', userSchema);

const showUsers = async () => {
    try {
        const uri = 'mongodb://localhost:27017/cyber-owl';
        await mongoose.connect(uri);
        const users = await User.find({});

        const output = JSON.stringify(users, null, 2);
        fs.writeFileSync('user-dump.txt', output);

        console.log('Data written to user-dump.txt');
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

showUsers();
