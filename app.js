require('dotenv').config();
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
let mongoose = require('mongoose')

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/api/v1', function (req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).send({
      message: "Database is not connected",
      readyState: mongoose.connection.readyState
    });
  }
  next();
});
app.use('/api/v1/users', usersRouter);
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/products', require('./routes/products'))
app.use('/api/v1/categories', require('./routes/categories'))
app.use('/api/v1/roles', require('./routes/roles'))
app.use('/api/v1/inventories', require('./routes/inventories'))
mongoose.set('bufferCommands', false);
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/NNPTUD-C5', {
  serverSelectionTimeoutMS: Number(process.env.MONGO_SERVER_SELECTION_TIMEOUT_MS || 5000),
  tls: process.env.MONGO_TLS ? process.env.MONGO_TLS === 'true' : undefined,
  tlsAllowInvalidCertificates: process.env.MONGO_TLS_ALLOW_INVALID_CERTS === 'true' ? true : undefined
})
  .catch(function (err) {
    console.error("mongoose connect error:", err && err.message ? err.message : err);
  });
mongoose.set('strictQuery', true);
mongoose.connection.on('connected', function () {
  console.log("connected");
})
mongoose.connection.on('disconnecting', function () {
  console.log("disconnected");
})
mongoose.connection.on('error', function (err) {
  console.error("mongoose connection error:", err && err.message ? err.message : err);
})

process.on('unhandledRejection', function (reason) {
  console.error("unhandledRejection:", reason && reason.message ? reason.message : reason);
});
process.on('uncaughtException', function (err) {
  console.error("uncaughtException:", err && err.message ? err.message : err);
});

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.send(err.message);
});

module.exports = app;
