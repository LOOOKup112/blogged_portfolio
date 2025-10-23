const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const userController = require('./common/user');
const { Authentication } = require('./middlewares/authentication');
const blogController = require('./common/blog');
const { trackUploadedFiles } = require('./middlewares/fileTracker');
const { checkPaginationParamsNGetConditions } = require('./middlewares/checkGetConditions');
const upload = require('./middlewares/uploader')('image', 'portfolio-blog')
var cors = require('cors');
const corsOptions = require('./utils/corsOptions');
const { fileDistributor } = require('./common/fileDistributor');
const systemSettingRouter = require('./settings/systemSetting/route')
// const { User } = require('./common/user');

// const user = new User()

dotenv.config();

const app = express();
app.use(cors(corsOptions))
app.use(
	express.urlencoded({
		extended: true,
	})
)

app.use(express.json());

app.use('/file/:category/:fileName', fileDistributor)

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected'))
.catch((err) => console.error(err));

app.route('/api/posts').post(
	trackUploadedFiles,
	upload.fields([
			{ name: 'thumbnail', maxCount: 1 },
	]),
	Authentication.verifyToken,
	Authentication.authenticateUser,
	blogController.create
).get(checkPaginationParamsNGetConditions, blogController.readList);

app.route('/api/posts/:postId')
	.put(
		trackUploadedFiles,
		upload.fields([
				{ name: 'thumbnail', maxCount: 1 },
		]),
		Authentication.verifyToken,
		Authentication.authenticateUser,
		blogController.update
	).get(blogController.readOne)
	.delete(blogController.delete);

app.route('/api/login').post(userController.login)
app.route('/api/register').post(userController.register)
app.use('/api/setting', systemSettingRouter)

const PORT = process.env.SERVER_PORT || 4001;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});



app.use(function (_, res) {
	res.status(404)
	res.send('route not found')
})

process.on('uncaughtException', function (err) {
  console.log(err)
})

app.use(function (err, req, res, _) {
	res.status(err.status || 500)
	res.json({
		message: err.message || err,
	})
})


