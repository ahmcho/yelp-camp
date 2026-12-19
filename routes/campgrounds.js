//CAMPGROUND ROUTES
var express = require("express");
var router = express.Router();
var Campground = require("../models/campground");
var Comment = require("../models/comment");
var Review = require("../models/review");
var middleware = require("../middleware");
var imageUpload = require("../middleware/imageUpload");

//INDEX - show campgrounds one page at a time
router.get("/", function(req, res){
    var PER_PAGE = 12;
    var search = req.query.search || "";
    var query = search ? {name: new RegExp(escapeRegex(search), 'i')} : {};
    var requestedPage = Math.max(parseInt(req.query.page, 10) || 1, 1);

    Campground.countDocuments(query, function(err, count){
        if(err){
            console.log(err);
            return res.redirect("/campgrounds");
        }
        var totalPages = Math.max(Math.ceil(count / PER_PAGE), 1);
        var currentPage = Math.min(requestedPage, totalPages);
        // only the fields the index page shows, as plain objects
        Campground.find(query)
            .select("name image price rating")
            .sort({_id: -1})
            .skip((currentPage - 1) * PER_PAGE)
            .limit(PER_PAGE)
            .lean()
            .exec(function(err, campgrounds){
                if(err){
                    console.log(err);
                    return res.redirect("/campgrounds");
                }
                var noMatch = null;
                if(search && count < 1) {
                    noMatch = "No campgrounds match that query, please try again.";
                }
                res.render("campgrounds/index", {
                    campgrounds: campgrounds,
                    noMatch: noMatch,
                    search: search,
                    total: count,
                    perPage: PER_PAGE,
                    currentPage: currentPage,
                    totalPages: totalPages,
                    page: 'campgrounds'
                });
            });
    });
});

//CREATE  - add new campground
router.post("/", middleware.isLoggedIn, imageUpload("image"), function(req, res) {
	if (!req.file) {
		req.flash('error', 'Please choose an image for the campground');
		return res.redirect('back');
	}
	// store the path of the saved image under the image property
	req.body.campground.image = '/uploads/' + req.file.filename;
	// add author to campground
	req.body.campground.author = {
		id: req.user._id,
		username: req.user.username
	}
	Campground.create(req.body.campground, function(err, campground) {
		if (err) {
			req.flash('error', err.message);
			return res.redirect('back');
		}
		res.redirect('/campgrounds/' + campground.id);
	});
});

//NEW - show form to create new campground
router.get("/new", middleware.isLoggedIn, function(req,res){
	res.render("campgrounds/new");
});

//SHOW ROUTE
router.get("/:id", function(req,res){
Campground.findById(req.params.id).populate("comments").populate({
	path: "reviews",
	options: {sort: {createdAt: -1}}
}).exec(function(err,foundCampground){
		if(err || !foundCampground){
			if(err){
				console.log(err);
			}
			req.flash("error", "Campground not found");
			return res.redirect("/campgrounds");
		}
		res.render("campgrounds/show", {campground: foundCampground});
	});
});

//EDIT CAMPGROUND ROUTE
router.get("/:id/edit", middleware.checkCampgroundOwnership ,function(req,res){
	Campground.findById(req.params.id, function(err, foundCampground){
		res.render("campgrounds/edit", {campground: foundCampground});
	});
});

//UPDATE CAMPGROUND ROUTE
router.put("/:id", middleware.checkCampgroundOwnership ,function(req,res){
	delete req.body.campground.rating;
	//find and update the correct campground
	Campground.findByIdAndUpdate(req.params.id, req.body.campground, function(err, updatedCampground){
		if(err){
			res.redirect("/campgrounds");
		} else {
			res.redirect("/campgrounds/" + req.params.id);
		}
	});
});

//DESTROY CAMPGROUND ROUTE
router.delete("/:id", middleware.checkCampgroundOwnership, function (req, res) {
    Campground.findById(req.params.id, function (err, campground) {
        if (err) {
            res.redirect("/campgrounds");
        } else {
            // deletes all comments associated with the campground
            Comment.remove({"_id": {$in: campground.comments}}, function (err) {
                if (err) {
                    console.log(err);
                    return res.redirect("/campgrounds");
                }
                // deletes all reviews associated with the campground
                Review.remove({"_id": {$in: campground.reviews}}, function (err) {
                    if (err) {
                        console.log(err);
                        return res.redirect("/campgrounds");
                    }
                    //  delete the campground
                    campground.remove();
                    req.flash("success", "Campground deleted successfully!");
                    res.redirect("/campgrounds");
                });
            });
        }
    });
});

function escapeRegex(text) {
    return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
};
module.exports = router;
