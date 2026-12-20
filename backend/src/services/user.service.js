const userModule = require('../models/user.model');

exports.getAllUsers = async () => {
    return await userModel.findAll();
};