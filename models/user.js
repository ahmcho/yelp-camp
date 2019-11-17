//MODELS/USER.JS
var mongoose = require('mongoose');
var passportLocalMongoose = require("passport-local-mongoose");

var UserSchema = new mongoose.Schema({
	username: {
		type: String,
		unique: true,
		required: true
	}, //user username
	password: String, //user password
	avatar: String,  //user avatar
	firstName: String, //user first name
	lastName: String, //user last name
	email: {
		type: String,
		unique: true,
		required: true
	},   //user email
	resetPasswordToken: String,
	resetPasswordExpires: Date,
	isAdmin: {
		type: Boolean,
		default: false
	} //check if user is admin
});

UserSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("User", UserSchema);
