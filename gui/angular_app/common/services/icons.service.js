'use strict';

app.factory('Icons', function ($q, $http, apiClient) {
    var Icons = {};

    Icons.get = function(url) {
        var deferred = $q.defer();
         $http.get(url).
        success(function(data, status, headers, config) {
             deferred.resolve(data);
        }).
        error(function(data, status, headers, config) {
             deferred.reject(status);
        });
         return deferred.promise;
    };

    return Icons;
  });
