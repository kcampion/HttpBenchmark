var local_storage_version = 1;
const remote = require('electron').remote;

var app = angular.module('app', [
  'electangular',
  //'ngAnimate',
  //'ngCookies',
  //'ngResource',
  //'ngSanitize',
  //'btford.socket-io',
  'ui.router',
  //'ui.router.stateHelper',
  'ngStorage',
  'chart.js'
])
    .config(function ($urlRouterProvider, ChartJsProvider) {
        $urlRouterProvider.otherwise('/dashboard');

        //$locationProvider.html5Mode(true);

        ///////$httpProvider.interceptors.push('authInterceptor');

        //ChartJsProvider.setOptions({colors: ['#803690', '#FDB45C', '#DCDCDC', '#46BFBD', '#00ADF9', '#949FB1', '#4D5360']});

        ChartJsProvider.setOptions({
            /*chartColors: [
              '#005fff',
              '#ff00bf',
              '#ff7d00'
            ],*/
            responsive: true
        });
    })
.factory('errorTrigger', function () {
    return function (exception) {
        console.log('errorTrigger');
        if (exception.message !== undefined) {
            console.error(exception.message);
        }

        if (exception.status !== undefined && exception.status === 401) {
            //logout();
        }
    }
});
