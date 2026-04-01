"use strict";

/* jshint node: true */

/*
 * This builds on the webServer of previous projects in that it exports the current
 * directory via webserver listing on a hard code (see portno below) port. It also
 * establishes a connection to the MongoDB named 'cs142project6'.
 *
 * To start the webserver run the command:
 *    node webServer.js
 *
 * Note that anyone able to connect to localhost:portNo will be able to fetch any file accessible
 * to the current user in the current directory or any of its children.
 *
 * This webServer exports the following URLs:
 * /              -  Returns a text status message.  Good for testing web server running.
 * /test          - (Same as /test/info)
 * /test/info     -  Returns the SchemaInfo object from the database (JSON format).  Good
 *                   for testing database connectivity.
 * /test/counts   -  Returns the population counts of the cs142 collections in the database.
 *                   Format is a JSON object with properties being the collection name and
 *                   the values being the counts.
 *
 * The following URLs need to be changed to fetch there reply values from the database.
 * /user/list     -  Returns an array containing all the User objects from the database.
 *                   (JSON format)
 * /user/:id      -  Returns the User object with the _id of id. (JSON format).
 * /photosOfUser/:id' - Returns an array with all the photos of the User (id). Each photo
 *                      should have all the Comments on the Photo (JSON format)
 *
 */

var mongoose = require('mongoose');
mongoose.Promise = require('bluebird');

var fs = require("fs");
var path = require('path');
var async = require('async');
var session = require('express-session');
var bodyParser = require('body-parser');
var multer = require('multer');
var processFormBody = multer({storage: multer.memoryStorage()}).single('uploadedphoto');

var cs142password = require('./cs142password.js');

// Load the Mongoose schema for User, Photo, Activity, and SchemaInfo
var User = require('./schema/user.js');
var Photo = require('./schema/photo.js');
var Activity = require('./schema/activity.js');
var SchemaInfo = require('./schema/schemaInfo.js');

var express = require('express');
var app = express();

var mongoUri = process.env.MONGODB_URI || 'mongodb://localhost/cs142project6';
var sessionSecret = process.env.SESSION_SECRET || 'secretKey';
var portno = Number(process.env.PORT) || 3000;
var imagesDirectory = path.join(__dirname, 'images');

app.use(session({secret: sessionSecret, resave: false, saveUninitialized: false}));
app.use(bodyParser.json());

// XXX - Your submission should work without this line. Comment out or delete this line for tests and before submission!
// var cs142models = require('./modelData/photoApp.js').cs142models;

mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });

// We have the express static module (http://expressjs.com/en/starter/static-files.html) do all
// the work for us.
app.use(express.static(__dirname));

function isValidObjectId(value) {
    return mongoose.Types.ObjectId.isValid(String(value));
}

function buildSafeUser(user) {
    var userSafe = JSON.parse(JSON.stringify(user));
    delete userSafe.password_digest;
    delete userSafe.salt;
    return userSafe;
}

function createActivitySafe(activity, callback) {
    Activity.create(activity, function (err, newActivity) {
        if (err) {
            console.error('Failed to create activity, got error: ', err);
            if (callback) {
                callback(err);
            }
            return;
        }

        console.log('Created activity with ID: ', newActivity._id);
        console.log('New Activity: ', newActivity);
        if (callback) {
            callback(null, newActivity);
        }
    });
}

function canUserViewPhoto(viewerId, photo) {
    return !photo.use_visibility_list ||
           String(viewerId) === String(photo.user_id) ||
           (photo.visibility_list || []).map(String).indexOf(String(viewerId)) !== -1;
}

function stripPhotoVisibilityFields(photo) {
    delete photo.use_visibility_list;
    delete photo.visibility_list;
    return photo;
}

function parseBooleanField(rawValue, defaultValue) {
    if (rawValue === undefined || rawValue === null || rawValue === '') {
        return {ok: true, value: defaultValue};
    }

    if (typeof rawValue === 'boolean') {
        return {ok: true, value: rawValue};
    }

    if (rawValue === 'true') {
        return {ok: true, value: true};
    }

    if (rawValue === 'false') {
        return {ok: true, value: false};
    }

    return {ok: false};
}

function parseJsonArrayField(rawValue) {
    if (rawValue === undefined || rawValue === null || rawValue === '') {
        return {ok: true, value: []};
    }

    try {
        var parsedValue = typeof rawValue === 'string' ? JSON.parse(rawValue) : rawValue;
        if (!Array.isArray(parsedValue)) {
            return {ok: false};
        }

        return {ok: true, value: parsedValue};
    } catch (err) {
        return {ok: false};
    }
}

function normalizeVisibilityOptions(requestBody, loggedInUserId, callback) {
    var useVisibilityListParsed = parseBooleanField(requestBody.useVisibilityList, false);
    var visibilityListParsed = parseJsonArrayField(requestBody.visibilityList);

    if (!useVisibilityListParsed.ok || !visibilityListParsed.ok) {
        callback('Invalid visibility settings.');
        return;
    }

    if (!useVisibilityListParsed.value) {
        callback(null, {
            use_visibility_list: false,
            visibility_list: [],
        });
        return;
    }

    var normalizedVisibilityList = [];
    var seenUserIds = {};
    var rawVisibilityList = visibilityListParsed.value;

    for (var i = 0; i < rawVisibilityList.length; i++) {
        var normalizedUserId = String(rawVisibilityList[i]);
        if (!isValidObjectId(normalizedUserId)) {
            callback('Invalid visibility settings.');
            return;
        }

        if (normalizedUserId === String(loggedInUserId) || seenUserIds[normalizedUserId]) {
            continue;
        }

        seenUserIds[normalizedUserId] = true;
        normalizedVisibilityList.push(normalizedUserId);
    }

    if (normalizedVisibilityList.length === 0) {
        callback(null, {
            use_visibility_list: true,
            visibility_list: [],
        });
        return;
    }

    User.find({_id: {$in: normalizedVisibilityList}}, function (err, users) {
        if (err) {
            console.error('Failed to validate visibility list, got error: ', err);
            callback('Failed to upload photo.');
            return;
        }

        if (!users || users.length !== normalizedVisibilityList.length) {
            callback('Invalid visibility settings.');
            return;
        }

        callback(null, {
            use_visibility_list: true,
            visibility_list: normalizedVisibilityList,
        });
    }).select("_id");
}

function cleanupUploadedFile(filepath) {
    fs.unlink(filepath, function (err) {
        if (err && err.code !== 'ENOENT') {
            console.error('Failed to clean up uploaded file, got error: ', err);
        }
    });
}

app.get('/', function (request, response) {
    response.send('Simple web server of files from ' + __dirname);
});

/*
 * Use express to handle argument passing in the URL.  This .get will cause express
 * To accept URLs with /test/<something> and return the something in request.params.p1
 * If implement the get as follows:
 * /test or /test/info - Return the SchemaInfo object of the database in JSON format. This
 *                       is good for testing connectivity with  MongoDB.
 * /test/counts - Return an object with the counts of the different collections in JSON format
 */
app.get('/test/:p1', function (request, response) {
    // Express parses the ":p1" from the URL and returns it in the request.params objects.
    console.log('/test called with param1 = ', request.params.p1);

    var param = request.params.p1 || 'info';

    if (param === 'info') {
        // Fetch the SchemaInfo. There should only one of them. The query of {} will match it.
        SchemaInfo.find({}, function (err, info) {
            if (err) {
                // Query returned an error.  We pass it back to the browser with an Internal Service
                // Error (500) error code.
                console.error('Doing /user/info error:', err);
                response.status(500).send(JSON.stringify(err));
                return;
            }
            if (info.length === 0) {
                // Query didn't return an error but didn't find the SchemaInfo object - This
                // is also an internal error return.
                response.status(500).send('Missing SchemaInfo');
                return;
            }

            // We got the object - return it in JSON format.
            console.log('SchemaInfo', info[0]);
            response.end(JSON.stringify(info[0]));
        });
    } else if (param === 'counts') {
        // In order to return the counts of all the collections we need to do an async
        // call to each collections. That is tricky to do so we use the async package
        // do the work.  We put the collections into array and use async.each to
        // do each .count() query.
        var collections = [
            {name: 'user', collection: User},
            {name: 'photo', collection: Photo},
            {name: 'schemaInfo', collection: SchemaInfo}
        ];
        async.each(collections, function (col, done_callback) {
            col.collection.countDocuments({}, function (err, count) {
                col.count = count;
                done_callback(err);
            });
        }, function (err) {
            if (err) {
                response.status(500).send(JSON.stringify(err));
            } else {
                var obj = {};
                for (var i = 0; i < collections.length; i++) {
                    obj[collections[i].name] = collections[i].count;
                }
                response.end(JSON.stringify(obj));

            }
        });
    } else {
        // If we know understand the parameter we return a (Bad Parameter) (400) status.
        response.status(400).send('Bad param ' + param);
    }
});

/*
 * URL /user/list - Return all the User object.
 */
app.get('/user/list', function (request, response) {
    if (!request.session.login_name) {
        response.status(401).send("You're not logged in.");
        return;
    }

    // Get a list of users, only keep _id, first_name, and last_name.
    User.find({}, function (err, userList) {
        if (err) {
            console.error('Failed to call /user/list, got error: ', err);
            response.status(400).send(JSON.stringify(err));
            return;
        }

        if (userList === null) {
            response.status(400).send('Missing userList.');
            return;
        }

        console.log('List of users: ', userList);
        response.end(JSON.stringify(userList));
    }).select("_id first_name last_name");
});

/*
 * URL /user/:id - Return the information for User (id)
 */
app.get('/user/:id', function (request, response) {
    if (!request.session.login_name) {
        response.status(401).send("You're not logged in.");
        return;
    }

    if (!isValidObjectId(request.params.id)) {
        response.status(400).send('Missing user.');
        return;
    }

    // Get user with the given id, only keep
    // _id, first_name, last_name, location, description, and occupation.
    User.findOne({_id: request.params.id}, function (err, user) {
        if (err) {
            console.error('Failed to call /user/:id, got error: ', err);
            response.status(400).send(JSON.stringify(err));
            return;
        }

        if (user === null) {
            response.status(400).send('Missing user.');
            return;
        }

        console.log('User: ', user);
        response.end(JSON.stringify(user));
    }).select("_id first_name last_name location description occupation");
});

/*
 * URL /photosOfUser/:id - Return the Photos for User (id)
 * Only keep the photos that are visible to the logged in user.
 */
app.get('/photosOfUser/:id', function (request, response) {
    if (!request.session.login_name) {
        response.status(401).send("You're not logged in.");
        return;
    }

    if (!isValidObjectId(request.params.id)) {
        response.status(400).send('Missing photoList.');
        return;
    }

    // Get a list of photos, only keep
    // _id, user_id, comments, file_name, and date_time.
    Photo.find({user_id: request.params.id}, function (err_photos, photoList) {
        if (err_photos) {
            console.error('Failed to call /photosOfUser/:id, got error: ', err_photos);
            response.status(400).send(JSON.stringify(err_photos));
            return;
        }

        if (photoList === null) {
            response.status(400).send('Missing photoList.');
            return;
        }

        photoList = JSON.parse(JSON.stringify(photoList));

        // For each photo, edit its comments.
        async.each(photoList, function (photo, done_callback_photo) {
            var commentList = photo.comments;
            if (commentList === null) {
                done_callback_photo("Missing commentList.");
                return;
            }

            // For each comment, remove user_id and add user,
            // only keep _id, first_name, and last_name.
            async.each(commentList, function (comment, done_callback_comment) {
                var userId = comment.user_id;
                if (userId === null) {
                    done_callback_comment("Missing userId.");
                    return;
                }
                delete comment.user_id;

                User.findOne({_id: userId}, function (err_user, user) {
                    if (err_user) {
                        console.error('Failed to find user, got error: ', err_user);
                        done_callback_comment(err_user);
                        return;
                    }

                    if (user === null) {
                        done_callback_comment('Missing user.');
                        return;
                    }

                    user = JSON.parse(JSON.stringify(user));
                    console.log('User: ', user);
                    comment.user = user;
                    done_callback_comment();
                }).select("_id first_name last_name");

            }, function (err_comment) {
                if (err_comment) {
                    done_callback_photo(err_comment);
                } else {
                    done_callback_photo();
                }
            });

        }, function (err_photo) {
            if (err_photo) {
                response.status(400).send(JSON.stringify(err_photo));
            } else {
                // Keep the photos that are visible to the logged in user.
                var photoListVisible = photoList.filter(function (photo) {
                    return canUserViewPhoto(request.session.user_id, photo);
                });
                // Strip visibility fields before sending response.
                photoListVisible.forEach(stripPhotoVisibilityFields);
                console.log('List of photos: ', photoListVisible);
                response.end(JSON.stringify(photoListVisible));
            }
        });

    }).select("_id user_id comments file_name date_time use_visibility_list visibility_list");
});


/*
 * URL /admin/login - Log in an account.
 */
app.post('/admin/login', function (request, response) {
    var login_name = request.body.login_name && request.body.login_name.trim();
    var password = request.body.password;
    if (!login_name || !password) {
        response.status(400).send("Invalid inputs.");
        return;
    }

    // Find the user with the correct login_name in the database.
    User.findOne({login_name: login_name}, function (err, user) {
        if (err) {
            console.error('Failed to find user, got error: ', err);
            response.status(400).send("Failed to login.");
            return;
        }

        if (!user) {
            response.status(400).send("Missing user.");
            return;
        }

        if (!cs142password.doesPasswordMatch(user.password_digest, user.salt, password)) {
            response.status(400).send("Incorrect password.");
            return;
        }

        // Store the logged in user in the session state.
        request.session.login_name = login_name;
        request.session.user_id = user._id;
        request.session.save(function (sessionErr) {
            if (sessionErr) {
                console.error('Failed to save session, got error: ', sessionErr);
                response.status(400).send("Failed to login.");
                return;
            }

            createActivitySafe({
                user_id: user._id,
                activity_type: "User logging in.",
            }, function () {
                response.end(JSON.stringify(buildSafeUser(user)));
            });
        });

    }).select("_id login_name first_name last_name location description occupation password_digest salt");
});

/*
 * URL /admin/session - Return the currently logged in user.
 */
app.get('/admin/session', function (request, response) {
    if (!request.session.login_name || !request.session.user_id) {
        response.status(401).send("You're not logged in.");
        return;
    }

    User.findOne({_id: request.session.user_id}, function (err, user) {
        if (err) {
            console.error('Failed to look up session user, got error: ', err);
            response.status(400).send("Failed to load session.");
            return;
        }

        if (!user) {
            request.session.destroy(function (destroyErr) {
                if (destroyErr) {
                    console.error('Failed to destroy invalid session, got error: ', destroyErr);
                }
                response.status(401).send("You're not logged in.");
            });
            return;
        }

        response.end(JSON.stringify(buildSafeUser(user)));
    }).select("_id login_name first_name last_name location description occupation password_digest salt");
});

/*
 * URL /admin/logout - Log out an account.
 */
app.post('/admin/logout', function (request, response) {
    if (!request.session.login_name) {
        response.status(400).send("You're not logged in.");
        return;
    }

    var logoutActivity = {
        user_id: request.session.user_id,
        activity_type: "User logging out.",
    };

    request.session.destroy(function (err) {
        if (err) {
            console.error('Failed to destroy session, got error: ', err);
            response.status(400).send("Failed to logout.");
            return;
        }

        createActivitySafe(logoutActivity, function () {
            response.end("Logging out.");
        });
    });
});

/*
 * URL /commentsOfPhoto/:photo_id - Add a new comment.
 */
app.post('/commentsOfPhoto/:photo_id', function (request, response) {
    if (!request.session.login_name) {
        response.status(400).send("You're not logged in.");
        return;
    }

    if (!isValidObjectId(request.params.photo_id)) {
        response.status(400).send('Missing photo.');
        return;
    }

    var comment = request.body.comment && request.body.comment.trim();
    if (!comment) {
        response.status(400).send("Empty comment.");
        return;
    }

    // Find the photo with the correct id in the database.
    Photo.findOne({_id: request.params.photo_id}, function (err, photo) {
        if (err) {
            console.error('Failed to call /commentsOfPhoto/:photo_id, got error: ', err);
            response.status(400).send(JSON.stringify(err));
            return;
        }

        if (!photo) {
            response.status(400).send('Missing photo.');
            return;
        }

        if (!canUserViewPhoto(request.session.user_id, photo)) {
            response.status(403).send('Not authorized to comment on this photo.');
            return;
        }

        // Append the new comment to the list of comments.
        photo.comments = photo.comments.concat([{
            comment: comment,
            user_id: request.session.user_id,
        }]);

        photo.save(function (saveErr, savedPhoto) {
            if (saveErr) {
                console.error('Failed to save photo comment, got error: ', saveErr);
                response.status(400).send("Failed to add comment.");
                return;
            }

            User.findOne({_id: savedPhoto.user_id}, function (photoUserErr, photo_user) {
                if (photoUserErr) {
                    console.error('Failed to find photo author for activity, got error: ', photoUserErr);
                    response.end("Added new comment.");
                    return;
                }

                if (photo_user === null) {
                    console.error('Missing author of the photo for activity logging.');
                    response.end("Added new comment.");
                    return;
                }

                createActivitySafe({
                    user_id: request.session.user_id,
                    activity_type: "A comment added.",
                    photo_file_name: savedPhoto.file_name,
                    photo_user_name: photo_user.first_name + " " + photo_user.last_name,
                }, function () {
                    response.end("Added new comment.");
                });
            }).select("_id first_name last_name");
        });
    });
});

/*
 * URL /photos/new - Add a new photo.
 */
app.post('/photos/new', function (request, response) {
    if (!request.session.login_name) {
        response.status(400).send("You're not logged in.");
        return;
    }

    processFormBody(request, response, function (err) {
        if (err) {
            console.error('Failed to call /photos/new, got error: ', err);
            response.status(400).send("Failed to upload photo.");
            return;
        }

        if (!request.file) {
            response.status(400).send("Missing file.");
            return;
        }

        if (request.file.fieldname !== "uploadedphoto" ||
            request.file.originalname === "" ||
            request.file.size === 0) {
            response.status(400).send("Invalid photo file.");
            return;
        }

        normalizeVisibilityOptions(request.body, request.session.user_id, function (visibilityErr, visibilityOptions) {
            if (visibilityErr) {
                response.status(400).send(visibilityErr);
                return;
            }

            // Add a unique prefix with a timestamp to the original filename.
            var timestamp = new Date().valueOf();
            var originalFilename = path.basename(request.file.originalname);
            var filename = "U" + String(timestamp) + originalFilename;
            var filepath = path.join(imagesDirectory, filename);

            // Write the file into the images directory.
            fs.writeFile(filepath, request.file.buffer, function (writeErr) {
                if (writeErr) {
                    console.error('Failed to call /photos/new, got error: ', writeErr);
                    response.status(400).send("Failed to upload photo.");
                    return;
                }

                var photo = {
                    file_name: filename,
                    user_id: request.session.user_id,
                    comments: [],
                    use_visibility_list: visibilityOptions.use_visibility_list,
                    visibility_list: visibilityOptions.visibility_list,
                };

                // Create a Photo object in the database.
                Photo.create(photo, function (photoErr, newPhoto) {
                    if (photoErr) {
                        console.error('Failed to create photo, got error: ', photoErr);
                        cleanupUploadedFile(filepath);
                        response.status(400).send("Failed to upload photo.");
                        return;
                    }

                    console.log('Created photo with ID: ', newPhoto._id);
                    console.log('New Photo: ', newPhoto);

                    User.findOne({_id: request.session.user_id}, function (userErr, uploadUser) {
                        if (userErr) {
                            console.error('Failed to find upload user, got error: ', userErr);
                            response.end("Uploaded photo.");
                            return;
                        }

                        if (!uploadUser) {
                            console.error('Missing upload user for activity logging.');
                            response.end("Uploaded photo.");
                            return;
                        }

                        createActivitySafe({
                            user_id: request.session.user_id,
                            activity_type: "A photo upload.",
                            photo_file_name: filename,
                            photo_user_name: uploadUser.first_name + " " + uploadUser.last_name,
                        }, function () {
                            response.end("Uploaded photo.");
                        });
                    }).select("_id first_name last_name");
                });
            });
        });
    });
});

/*
 * URL /user - Register a new account.
 */
app.post('/user', function (request, response) {
    var login_name = request.body.login_name && request.body.login_name.trim();
    var password = request.body.password;
    var first_name = request.body.first_name && request.body.first_name.trim();
    var last_name = request.body.last_name && request.body.last_name.trim();
    var location = request.body.location;
    var description = request.body.description;
    var occupation = request.body.occupation;

    if (!login_name || !password || !first_name || !last_name) {
        response.status(400).send("Invalid inputs.");
        return;
    }

    User.findOne({login_name: login_name}, function (err, user) {
        if (err) {
            console.error('Failed to call /user, got error: ', err);
            response.status(400).send("Failed to register.");
            return;
        }

        if (user) {
            response.status(400).send("Login name existed.");
            return;
        }

        var passwordEntry = cs142password.makePasswordEntry(password);
        var newUserInfo = {
            first_name: first_name,
            last_name: last_name,
            location: location,
            description: description,
            occupation: occupation,
            login_name: login_name,
            password_digest: passwordEntry.hash,
            salt: passwordEntry.salt,
        };

        // Create a User object in the database.
        User.create(newUserInfo, function (createErr, newUser) {
            if (createErr) {
                console.error('Failed to create user, got error: ', createErr);
                response.status(400).send("Failed to register.");
                return;
            }

            console.log('Created user with ID: ', newUser._id);
            createActivitySafe({
                user_id: newUser._id,
                activity_type: "User registering.",
            }, function () {
                response.end("Registered new user.");
            });
        });
    });
});


/* User Story: Extend user profile detail with usage */

/*
 * URL /mostRecentPhoto/:id - Return the most recently uploaded photo for User (id).
 */
app.get('/mostRecentPhoto/:id', function (request, response) {
    if (!request.session.login_name) {
        response.status(401).send("You're not logged in.");
        return;
    }

    if (!isValidObjectId(request.params.id)) {
        response.status(400).send('Missing photoList.');
        return;
    }

    // Get a list of photos, only keep
    // _id, user_id, comments, file_name, and date_time.
    Photo.find({user_id: request.params.id}, function (err, photoList) {
        if (err) {
            console.error('Failed to call /mostRecentPhoto/:id, got error: ', err);
            response.status(400).send(JSON.stringify(err));
            return;
        }

        if (photoList === null) {
            response.status(400).send('Missing photoList.');
            return;
        }

        if (photoList.length === 0) {
            response.end(JSON.stringify(null));
            return;
        }

        photoList = JSON.parse(JSON.stringify(photoList));
        // Keep the photos that are visible to the logged in user.
        var photoListVisible = photoList.filter(function (photo) {
            return canUserViewPhoto(request.session.user_id, photo);
        });

        if (photoListVisible.length === 0) {
            response.end(JSON.stringify(null));
            return;
        }

        // Get the most recently uploaded photo.
        var photo = photoListVisible.reduce(function (acc, cur) {
            return new Date(cur.date_time) > new Date(acc.date_time) ? cur : acc;
        });
        console.log('Most recent photo: ', stripPhotoVisibilityFields(photo));
        response.end(JSON.stringify(photo));

    }).select("_id user_id comments file_name date_time use_visibility_list visibility_list");
});

/*
 * URL /photoWithMostComment/:id - Return the photo with the most comments for User (id).
 */
app.get('/photoWithMostComment/:id', function (request, response) {
    if (!request.session.login_name) {
        response.status(401).send("You're not logged in.");
        return;
    }

    if (!isValidObjectId(request.params.id)) {
        response.status(400).send('Missing photoList.');
        return;
    }

    // Get a list of photos, only keep
    // _id, user_id, comments, file_name, and date_time.
    Photo.find({user_id: request.params.id}, function (err, photoList) {
        if (err) {
            console.error('Failed to call /photoWithMostComment/:id, got error: ', err);
            response.status(400).send(JSON.stringify(err));
            return;
        }

        if (photoList === null) {
            response.status(400).send('Missing photoList.');
            return;
        }

        if (photoList.length === 0) {
            response.end(JSON.stringify(null));
            return;
        }

        photoList = JSON.parse(JSON.stringify(photoList));
        // Keep the photos that are visible to the logged in user.
        var photoListVisible = photoList.filter(function (photo) {
            return canUserViewPhoto(request.session.user_id, photo);
        });

        if (photoListVisible.length === 0) {
            response.end(JSON.stringify(null));
            return;
        }

        // Get the photo with the most comments.
        var photo = photoListVisible.reduce(function (acc, cur) {
            return cur.comments.length > acc.comments.length ? cur : acc;
        });
        console.log('Photo with most comments: ', stripPhotoVisibilityFields(photo));
        response.end(JSON.stringify(photo));

    }).select("_id user_id comments file_name date_time use_visibility_list visibility_list");
});


/* User Story: Activity feed */

/*
 * URL /recentActivities - Return the 5 most recent activites.
 */
app.get('/recentActivities', function (request, response) {
    if (!request.session.login_name) {
        response.status(401).send("You're not logged in.");
        return;
    }

    // Get the 5 most recent activities using MongoDB sort and limit.
    Activity.find({}).sort({date_time: -1}).limit(5).exec(function (err, activityList) {
        if (err) {
            console.error('Failed to call /recentActivities, got error: ', err);
            response.status(400).send(JSON.stringify(err));
            return;
        }

        if (activityList === null) {
            response.status(400).send('Missing activityList.');
            return;
        }

        activityList = JSON.parse(JSON.stringify(activityList));

        // Collect photo file names that need visibility checks.
        var photoFileNames = activityList
            .filter(function (act) {
                return act.photo_file_name;
            })
            .map(function (act) {
                return act.photo_file_name;
            });

        if (photoFileNames.length === 0) {
            console.log('List of 5 most recent activities: ', activityList);
            response.end(JSON.stringify(activityList));
            return;
        }

        // Batch lookup photos to check visibility.
        Photo.find({file_name: {$in: photoFileNames}}, function (err_photo, photos) {
            if (err_photo) {
                console.error('Failed to lookup photos for visibility, got error: ', err_photo);
                response.status(400).send(JSON.stringify(err_photo));
                return;
            }

            var photoMap = {};
            if (photos) {
                photos.forEach(function (p) {
                    photoMap[p.file_name] = p;
                });
            }

            // Blank out photo_file_name for restricted photos.
            activityList.forEach(function (act) {
                if (act.photo_file_name) {
                    var photo = photoMap[act.photo_file_name];
                    if (photo && !canUserViewPhoto(request.session.user_id, photo)) {
                        delete act.photo_file_name;
                    }
                }
            });

            console.log('List of 5 most recent activities: ', activityList);
            response.end(JSON.stringify(activityList));
        });
    });
});


/* User Story: Sidebar list marks users with new activity */

/*
 * URL /lastActivity/:id - Return the last activity for User (id).
 */
app.get('/lastActivity/:id', function (request, response) {
    if (!request.session.login_name) {
        response.status(401).send("You're not logged in.");
        return;
    }

    if (!isValidObjectId(request.params.id)) {
        response.end(JSON.stringify(null));
        return;
    }

    // Get the most recent activity using MongoDB sort and limit.
    Activity.find({user_id: request.params.id}).sort({date_time: -1}).limit(1).exec(function (err, activityList) {
        if (err) {
            console.error('Failed to call /lastActivity/:id, got error: ', err);
            response.status(400).send(JSON.stringify(err));
            return;
        }

        if (activityList === null || activityList.length === 0) {
            response.end(JSON.stringify(null));
            return;
        }

        var activity = JSON.parse(JSON.stringify(activityList[0]));

        // If the activity references a photo, check visibility.
        if (activity.photo_file_name) {
            Photo.findOne({file_name: activity.photo_file_name}, function (err_photo, photo) {
                if (err_photo) {
                    console.error('Failed to lookup photo for visibility, got error: ', err_photo);
                    response.status(400).send(JSON.stringify(err_photo));
                    return;
                }

                if (photo && !canUserViewPhoto(request.session.user_id, photo)) {
                    delete activity.photo_file_name;
                }

                console.log('Last activity of user: ', activity);
                response.end(JSON.stringify(activity));
            });
        } else {
            console.log('Last activity of user: ', activity);
            response.end(JSON.stringify(activity));
        }
    });
});


var server = app.listen(portno, function () {
    var port = server.address().port;
    console.log('Listening at http://localhost:' + port + ' exporting the directory ' + __dirname);
});
