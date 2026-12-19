//IMAGE UPLOAD MIDDLEWARE
//Parses a multipart/form-data request without third-party packages.
//Text fields are stored in req.body (nested names like campground[name] become objects),
//and the image in the named field is saved to public/uploads and exposed as req.file.
var fs = require("fs");
var path = require("path");

var UPLOAD_DIR = path.join(__dirname, "..", "public", "uploads");
var MAX_BYTES = 10 * 1024 * 1024;
var IMAGE_EXT = /\.(jpg|jpeg|png|gif)$/i;
// first bytes of each accepted image format
var IMAGE_SIGNATURES = [
    /^\x89PNG\r\n\x1a\n/,
    /^\xff\xd8\xff/,
    /^GIF8[79]a/
];

function getBoundary(contentType) {
    var match = /boundary=(?:"([^"]+)"|([^;\s]+))/i.exec(contentType);
    return match ? (match[1] || match[2]) : null;
}

function readBody(req, limit, callback) {
    var chunks = [];
    var size = 0;
    var finished = false;
    function finish(err, body) {
        if (!finished) {
            finished = true;
            callback(err, body);
        }
    }
    req.on("data", function(chunk) {
        size += chunk.length;
        if (size > limit) {
            return finish(new Error("Image must be smaller than 10 MB"));
        }
        chunks.push(chunk);
    });
    req.on("end", function() {
        finish(null, Buffer.concat(chunks));
    });
    req.on("error", finish);
}

function parseHeaders(text) {
    var headers = {};
    text.split("\r\n").forEach(function(line) {
        var index = line.indexOf(":");
        if (index > -1) {
            headers[line.slice(0, index).trim().toLowerCase()] = line.slice(index + 1).trim();
        }
    });
    return headers;
}

function parseDisposition(value) {
    var params = {};
    value.split(";").slice(1).forEach(function(part) {
        var match = /^\s*([^=]+)="?([^"]*)"?\s*$/.exec(part);
        if (match) {
            params[match[1].trim().toLowerCase()] = match[2];
        }
    });
    return params;
}

// splits the body into parts: { headers, content }
function parseMultipart(body, boundary) {
    // a leading CRLF lets the first boundary match the same delimiter as the rest
    var data = Buffer.concat([Buffer.from("\r\n"), body]);
    var delimiter = Buffer.from("\r\n--" + boundary);
    var parts = [];
    var pos = data.indexOf(delimiter);
    while (pos !== -1) {
        pos += delimiter.length;
        // "--" after a boundary marks the closing boundary
        if (data[pos] === 0x2d && data[pos + 1] === 0x2d) break;
        pos += 2; // skip the CRLF that ends the boundary line
        var next = data.indexOf(delimiter, pos);
        if (next === -1) break;
        var part = data.slice(pos, next);
        var split = part.indexOf("\r\n\r\n");
        if (split !== -1) {
            parts.push({
                headers: parseHeaders(part.slice(0, split).toString("utf8")),
                content: part.slice(split + 4)
            });
        }
        pos = next;
    }
    return parts;
}

// sets obj["campground"]["name"] from a key like "campground[name]"
function setNested(target, key, value) {
    var keys = key.split(/[\[\]]/).filter(Boolean);
    var obj = target;
    for (var i = 0; i < keys.length - 1; i++) {
        if (typeof obj[keys[i]] !== "object" || obj[keys[i]] === null) {
            obj[keys[i]] = {};
        }
        obj = obj[keys[i]];
    }
    obj[keys[keys.length - 1]] = value;
}

function isImage(buffer) {
    var head = buffer.slice(0, 8).toString("latin1");
    return IMAGE_SIGNATURES.some(function(signature) {
        return signature.test(head);
    });
}

function saveFile(file, callback) {
    fs.mkdir(UPLOAD_DIR, { recursive: true }, function(err) {
        if (err) return callback(err);
        fs.writeFile(file.path, file.content, function(err) {
            callback(err);
        });
    });
}

module.exports = function imageUpload(fieldName) {
    return function(req, res, next) {
        var contentType = req.headers["content-type"] || "";
        var boundary = /multipart\/form-data/i.test(contentType) ? getBoundary(contentType) : null;
        if (!boundary) return next();

        function fail(message) {
            req.flash("error", message);
            res.redirect("back");
        }

        readBody(req, MAX_BYTES, function(err, body) {
            if (err) return fail(err.message);

            req.body = req.body || {};
            var file = null;
            var parts = parseMultipart(body, boundary);
            for (var i = 0; i < parts.length; i++) {
                var disposition = parts[i].headers["content-disposition"];
                if (!disposition) continue;
                var params = parseDisposition(disposition);
                if (params.filename === undefined) {
                    setNested(req.body, params.name, parts[i].content.toString("utf8"));
                } else if (params.name === fieldName && params.filename) {
                    file = { originalname: params.filename, content: parts[i].content };
                }
            }

            if (!file) return next();
            if (!IMAGE_EXT.test(file.originalname)) {
                return fail("Only image files are allowed!");
            }
            if (!isImage(file.content)) {
                return fail("Only image files are allowed!");
            }

            var safeName = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, "_");
            file.filename = Date.now() + "-" + safeName;
            file.path = path.join(UPLOAD_DIR, file.filename);
            saveFile(file, function(err) {
                if (err) return next(err);
                req.file = {
                    originalname: file.originalname,
                    filename: file.filename,
                    path: file.path
                };
                next();
            });
        });
    };
};
