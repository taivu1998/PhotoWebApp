"use strict";
/*
 *  Defined the Mongoose Schema and return a Model for an Activity.
 */
/* jshint node: true */

var mongoose = require('mongoose');

// create a schema
var activitySchema = new mongoose.Schema({
    user_id: mongoose.Schema.Types.ObjectId,  // The ID of the user who performed the activity.
    activity_type: String,  // Type of the activity.
    date_time: {type: Date, default: Date.now},  // The date and time when the activity was performed.
    photo_file_name: {type: String, default: ""},   // The file name of the photo associated with the activity.
    photo_user_name: {type: String, default: ""},   // The name of the author of the photo associated with the activity.
});

// we need to create a model using it
var Activity = mongoose.model('Activity', activitySchema);

// make this available to our users in our Node applications
module.exports = Activity;