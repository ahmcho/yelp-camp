//SEEDS
//Adds generated campgrounds, each with one comment, to the database.
//Every campground and comment is written by the first existing user (created if none exists).
var crypto = require("crypto");
var mongoose = require("mongoose");
var Campground = require("./models/campground");
var Comment = require("./models/comment");
var User = require("./models/user");

var CAMPGROUND_COUNT = 100000;
var BATCH_SIZE = 1000;
var images = [
	"https://www.nps.gov/shen/planyourvisit/images/20170712_A7A9022_nl_Campsites_BMCG_960.jpg",
	"https://assets.simpleviewinc.com/simpleview/image/fetch/c_fill,h_452,q_75,w_982/http://res.cloudinary.com/simpleview/image/upload/v1469218578/clients/lanecounty/constitution_grove_campground_by_natalie_inouye_417476ef-05c3-464d-99bd-032bb0ee0bd5.png",
	"https://www.nps.gov/mora/planyourvisit/images/OhanaCampground2016_CMeleedy_01_web.jpeg"
];

// returns the first user by creation order, or creates a seed user if there are none
async function getAuthor() {
	var user = await User.findOne({}).sort({_id: 1});
	if (user) return user;
	var newUser = new User({username: "seed", email: "seed@example.com"});
	return new Promise(function(resolve, reject) {
		User.register(newUser, crypto.randomBytes(16).toString("hex"), function(err, created) {
			if (err) return reject(err);
			resolve(created);
		});
	});
}

function buildBatch(start, end, author) {
	var authorRef = {id: author._id, username: author.username};
	var campgrounds = [];
	var comments = [];
	for (var i = start; i < end; i++) {
		var commentId = mongoose.Types.ObjectId();
		comments.push({
			_id: commentId,
			text: "Great campground, thanks for sharing!",
			author: authorRef
		});
		campgrounds.push({
			name: "Campground " + (i + 1),
			price: String(5 + (i % 50)),
			image: images[i % images.length],
			description: "Generated campground " + (i + 1) + ".",
			author: authorRef,
			comments: [commentId]
		});
	}
	return {campgrounds: campgrounds, comments: comments};
}

async function seedDB(){
	try {
		var author = await getAuthor();
		console.log("Seeding as " + author.username);
		for (var start = 0; start < CAMPGROUND_COUNT; start += BATCH_SIZE) {
			var end = Math.min(start + BATCH_SIZE, CAMPGROUND_COUNT);
			var batch = buildBatch(start, end, author);
			// comments first so the campground references always point at saved documents
			await Comment.insertMany(batch.comments);
			await Campground.insertMany(batch.campgrounds);
			console.log("Added " + end + " / " + CAMPGROUND_COUNT);
		}
		console.log("Seeding finished");
	} catch(err) {
		console.log(err);
	}
}

module.exports = seedDB;
