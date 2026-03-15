var _electronGoogleAnalytics = require('electron-google-analytics');

var _nodeMachineId = require('node-machine-id');


/**
 * Lib electron-google-analytics
 *
 * import Analytics from 'electron-google-analytics';
 * const analytics = new Analytics('UA-XXXXXXXX-X');
 */
/*
module.exports = function () {
  var _electronGoogleAnalytics2 = _interopRequireDefault(_electronGoogleAnalytics);
  function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }
  return analytics = new _electronGoogleAnalytics2.default('UA-102822148-1');
}
*/

var GoogleAnalytics = function () {};

GoogleAnalytics.prototype.getSession = function () {
  var _electronGoogleAnalytics2 = _interopRequireDefault(_electronGoogleAnalytics);
  function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }
  return new _electronGoogleAnalytics2.default('UA-102822148-1'); // Http Benchmark
};

GoogleAnalytics.prototype.getMachineId = function () {
  return (0, _nodeMachineId.machineIdSync)({ original: true });
};

module.exports = new GoogleAnalytics();
