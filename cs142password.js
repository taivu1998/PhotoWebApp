"use strict";

var crypto = require('crypto');

/**
 * Return a salted and hashed password entry.
 * @param {string} clearTextPassword - The plaintext password.
 * @returns {{salt: string, hash: string}} - The salt (16 hex chars) and hash (40 hex chars).
 */
function makePasswordEntry(clearTextPassword) {
    var salt = crypto.randomBytes(8).toString('hex');
    var hash = crypto.createHash('sha1').update(clearTextPassword + salt).digest('hex');
    return {salt: salt, hash: hash};
}

/**
 * Return true if the specified clearTextPassword matches the hash with the given salt.
 * @param {string} hash - The stored hash (40 hex chars).
 * @param {string} salt - The stored salt (16 hex chars).
 * @param {string} clearTextPassword - The plaintext password to check.
 * @returns {boolean}
 */
function doesPasswordMatch(hash, salt, clearTextPassword) {
    var computedHash = crypto.createHash('sha1').update(clearTextPassword + salt).digest('hex');
    return computedHash === hash;
}

module.exports = {makePasswordEntry, doesPasswordMatch};
