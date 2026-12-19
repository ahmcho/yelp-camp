require('dotenv').config();
var express    = require('express'),
	app 	   = express(),
	bodyParser = require("body-parser"),
	mongoose   = require("mongoose"),
	flash	   = require("connect-flash"),
	passport   = require("passport"),
	LocalStrategy = require("passport-local"),
	methodOverride = require("method-override"),
	Campground = require("./models/campground"),
	Comment    = require("./models/comment"),
	User 	   = require("./models/user"),
	seedDB 	   = require("./seeds");

//requiring routes
var commentRoutes 	 = require("./routes/comments"),
	reviewRoutes 	 = require("./routes/reviews"),
	campgroundRoutes = require("./routes/campgrounds"),
	authRoutes 		 = require("./routes/index");
app.locals.moment = require("moment");
// version for cache-busting static assets: changes whenever the files change
app.locals.assetVersion = ["stylesheets/main.css", "javascripts/main.js"].map(function(file){
	return Math.floor(require("fs").statSync(__dirname + "/public/" + file).mtimeMs);
}).join("-");

mongoose.connect(process.env.DATABASEURL, {useNewUrlParser: true,useUnifiedTopology: true});
//mongoose.connect(process.env.DATABASEURL, {useNewUrlParser: true,useUnifiedTopology: true});
//mongodb+srv://ahmcho:operation1994K@wdb-md-j4t7f.gcp.mongodb.net/yelp_camp_v16_d?retryWrites=true&w=majority
app.use(bodyParser.urlencoded({extended: true}));
app.set('view engine', 'ejs');
app.use(express.static(__dirname + "/public"));
app.use(methodOverride("_method"));
app.use(flash());
// seed the database seedDB();

//Passport Configuration
app.use(require("express-session")({
	secret: "Follow the white rabbit",
	resave: false,
	saveUninitialized: false
}));

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use(function(req,res,next){
	res.locals.currentUser = req.user;
	res.locals.error = req.flash("error");
	res.locals.success = req.flash("success");
	next();
});

app.use("/", authRoutes);
app.use("/campgrounds", campgroundRoutes);
app.use("/campgrounds/:id/comments",commentRoutes);
app.use("/campgrounds/:id/reviews", reviewRoutes);

app.listen(process.env.PORT, process.env.IP, function(){
	console.log("YelpCamp is ON");
})