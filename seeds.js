var mongoose = require("mongoose");
var Campground = require("./models/campground");
var Comment = require("./models/comment");
var seeds = [
	{
		name: "Cloud's rest",
		image: "https://www.nps.gov/shen/planyourvisit/images/20170712_A7A9022_nl_Campsites_BMCG_960.jpg",
		description: "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Amet debitis asperiores distinctio, veniam ab laborum et illo necessitatibus veritatis cum at provident dolorum ipsam officiis officia. Eaque vel mollitia deleniti, dolorum error dolores consequatur voluptatum molestiae est, ab inventore tempora. Facilis, quo! Possimus tempora quos ducimus odit, fugiat doloribus. Hic quis obcaecati est modi quae maxime dolore consequuntur, iusto dolorem similique. Voluptatem beatae molestiae quos accusamus et quod ex iusto eligendi libero! Nisi, praesentium tempora deleniti, provident eligendi et dolorem consequatur deserunt sint maxime minima dolores inventore distinctio impedit soluta fugiat similique sequi nostrum libero nemo ipsa sed ab tempore omnis. Dolores laudantium at corporis ex itaque vitae hic soluta libero dicta! Doloremque tempore dolores ea nostrum laudantium voluptatum voluptates esse deserunt autem hic dolorum odit pariatur aliquid enim iure architecto, numquam modi? Veniam maxime laborum officia a, dolores alias libero quisquam veritatis corrupti eveniet. Facere ipsa dolor provident esse repudiandae suscipit dignissimos excepturi cum qui autem. Sed maxime quis quos est esse pariatur quas perferendis incidunt laboriosam ratione, modi asperiores accusamus totam. Distinctio ullam iste sequi error eligendi libero reiciendis, blanditiis omnis. Neque asperiores reiciendis necessitatibus. Facilis, voluptas, ipsam! Eaque consectetur recusandae accusantium minus maxime quasi atque culpa laboriosam."
	},
	{
		name: "Mountain Rider",
		image: "https://assets.simpleviewinc.com/simpleview/image/fetch/c_fill,h_452,q_75,w_982/http://res.cloudinary.com/simpleview/image/upload/v1469218578/clients/lanecounty/constitution_grove_campground_by_natalie_inouye_417476ef-05c3-464d-99bd-032bb0ee0bd5.png",
		description: "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Amet debitis asperiores distinctio, veniam ab laborum et illo necessitatibus veritatis cum at provident dolorum ipsam officiis officia. Eaque vel mollitia deleniti, dolorum error dolores consequatur voluptatum molestiae est, ab inventore tempora. Facilis, quo! Possimus tempora quos ducimus odit, fugiat doloribus. Hic quis obcaecati est modi quae maxime dolore consequuntur, iusto dolorem similique. Voluptatem beatae molestiae quos accusamus et quod ex iusto eligendi libero! Nisi, praesentium tempora deleniti, provident eligendi et dolorem consequatur deserunt sint maxime minima dolores inventore distinctio impedit soluta fugiat similique sequi nostrum libero nemo ipsa sed ab tempore omnis. Dolores laudantium at corporis ex itaque vitae hic soluta libero dicta! Doloremque tempore dolores ea nostrum laudantium voluptatum voluptates esse deserunt autem hic dolorum odit pariatur aliquid enim iure architecto, numquam modi? Veniam maxime laborum officia a, dolores alias libero quisquam veritatis corrupti eveniet. Facere ipsa dolor provident esse repudiandae suscipit dignissimos excepturi cum qui autem. Sed maxime quis quos est esse pariatur quas perferendis incidunt laboriosam ratione, modi asperiores accusamus totam. Distinctio ullam iste sequi error eligendi libero reiciendis, blanditiis omnis. Neque asperiores reiciendis necessitatibus. Facilis, voluptas, ipsam! Eaque consectetur recusandae accusantium minus maxime quasi atque culpa laboriosam."
	},
	{
		name: "Curved Hall",
		image: "https://www.nps.gov/mora/planyourvisit/images/OhanaCampground2016_CMeleedy_01_web.jpeg",
		description: "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Amet debitis asperiores distinctio, veniam ab laborum et illo necessitatibus veritatis cum at provident dolorum ipsam officiis officia. Eaque vel mollitia deleniti, dolorum error dolores consequatur voluptatum molestiae est, ab inventore tempora. Facilis, quo! Possimus tempora quos ducimus odit, fugiat doloribus. Hic quis obcaecati est modi quae maxime dolore consequuntur, iusto dolorem similique. Voluptatem beatae molestiae quos accusamus et quod ex iusto eligendi libero! Nisi, praesentium tempora deleniti, provident eligendi et dolorem consequatur deserunt sint maxime minima dolores inventore distinctio impedit soluta fugiat similique sequi nostrum libero nemo ipsa sed ab tempore omnis. Dolores laudantium at corporis ex itaque vitae hic soluta libero dicta! Doloremque tempore dolores ea nostrum laudantium voluptatum voluptates esse deserunt autem hic dolorum odit pariatur aliquid enim iure architecto, numquam modi? Veniam maxime laborum officia a, dolores alias libero quisquam veritatis corrupti eveniet. Facere ipsa dolor provident esse repudiandae suscipit dignissimos excepturi cum qui autem. Sed maxime quis quos est esse pariatur quas perferendis incidunt laboriosam ratione, modi asperiores accusamus totam. Distinctio ullam iste sequi error eligendi libero reiciendis, blanditiis omnis. Neque asperiores reiciendis necessitatibus. Facilis, voluptas, ipsam! Eaque consectetur recusandae accusantium minus maxime quasi atque culpa laboriosam."
	}
];

async function seedDB(){
	try {
			await Comment.remove({});
			await Campground.remove({});
			console.log("Comments removed");
			for(const seed of seeds){
			let campground = await Campground.create(seed);
			let comment = await Comment.create(
				{
					text: 'This place is great, but I wish there was internet',
					author: 'Homer'
				}
			);
			campground.comments.push(comment);
			campground.save();
			}	
	} catch(err) {
		console.log(err);
	}
}

module.exports = seedDB;