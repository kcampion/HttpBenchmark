app.controller('MainCtrl', function ($rootScope, $scope) {
    console.log('** MainCtrl');
    $scope.isActive = function (route) {
        return route === $location.path();
    };
});
